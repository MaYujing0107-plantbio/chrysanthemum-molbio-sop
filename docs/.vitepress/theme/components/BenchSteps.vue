<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

export interface BenchStepItem {
  /** Stable unique ID within this protocol */
  id: string
  /** Optional stage/section header label, e.g., 'A. 工作区与个人准备' */
  stage?: string
  /** Concise step title */
  title: string
  /** Actionable bench description */
  detail: string
  /** Optional countdown timer duration in seconds */
  timerSeconds?: number
  /** Optional timer label, e.g., '冰上孵育' or '高速离心' */
  timerLabel?: string
  /** Optional practical tip */
  tip?: string
  /** Highlight safe stopping point badge */
  safeStop?: boolean
}

export interface BenchStepsProps {
  /** Unique storage key suffix for localStorage isolation */
  protocolId: string
  /** Heading title, e.g., '实验台分步执行' */
  title?: string
  /** Ordered bench steps */
  steps: BenchStepItem[]
}

const props = withDefaults(defineProps<BenchStepsProps>(), {
  title: '实验台分步执行'
})

type TimerStatus = 'idle' | 'running' | 'paused' | 'done'

interface TimerState {
  durationMs: number
  remainingMs: number
  deadline: number | null
  status: TimerStatus
}

interface StoredProgress {
  startedAt: string | null
  checked: Record<string, string>
  operatorNote: string
}

const heading = computed(() => props.title?.trim() || '实验台分步执行')
const storageKey = computed(() => `chrysanthemum-sop:bench:${props.protocolId}`)

const benchMode = ref(false)
const muted = ref(false)
const startedAt = ref<string | null>(null)
const operatorNote = ref('')
const confirmingClear = ref(false)
const storageWarning = ref('')
const exportFeedback = ref('')
const exportFeedbackError = ref(false)
const copying = ref(false)

/** Map of step id -> ISO completion timestamp */
const completed = reactive(new Map<string, string>())
const timers = reactive(new Map<string, TimerState>())

let hydrated = false
let disposed = false
let tickHandle: ReturnType<typeof setInterval> | undefined
let feedbackTimer: ReturnType<typeof setTimeout> | undefined
let audioContext: AudioContext | null = null

function durationMs(step: BenchStepItem): number {
  const seconds = step.timerSeconds
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return 0
  return Math.max(1, seconds * 1000)
}

function timerLabel(step: BenchStepItem): string {
  return step.timerLabel?.trim() || '计时器'
}

const normalizedSteps = computed(() => {
  let previousStage = ''
  return props.steps.map((step, index) => {
    const stageLabel = step.stage?.trim() ?? ''
    const showStage = stageLabel.length > 0 && stageLabel !== previousStage
    previousStage = stageLabel
    return {
      step,
      number: index + 1,
      stageLabel,
      showStage,
      timerMs: durationMs(step)
    }
  })
})

const totalCount = computed(() => props.steps.length)
const completedCount = computed(() => {
  let count = 0
  for (const step of props.steps) {
    if (completed.has(step.id)) count += 1
  }
  return count
})
const progressPercent = computed(() => totalCount.value === 0
  ? 0
  : Math.round((completedCount.value / totalCount.value) * 100))

function isCompleted(id: string): boolean {
  return completed.has(id)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function ensureStarted() {
  if (!startedAt.value) startedAt.value = new Date().toISOString()
}

function saveProgress() {
  if (!hydrated || typeof window === 'undefined') return
  try {
    const payload: StoredProgress = {
      startedAt: startedAt.value,
      checked: Object.fromEntries(completed),
      operatorNote: operatorNote.value
    }
    window.localStorage.setItem(storageKey.value, JSON.stringify(payload))
    storageWarning.value = ''
  } catch {
    storageWarning.value = '无法写入本机进度，请及时导出实验记录。'
  }
}

function toggleStep(id: string, event: Event) {
  const target = event.target
  if (!(target instanceof HTMLInputElement)) return
  if (target.checked) {
    ensureStarted()
    completed.set(id, new Date().toISOString())
  } else {
    completed.delete(id)
  }
  saveProgress()
}

function handleNoteInput(event: Event) {
  const target = event.target
  if (!(target instanceof HTMLTextAreaElement)) return
  operatorNote.value = target.value
  ensureStarted()
  saveProgress()
}

function beginClear() {
  confirmingClear.value = true
}

function cancelClear() {
  confirmingClear.value = false
}

function clearProgress() {
  completed.clear()
  startedAt.value = null
  operatorNote.value = ''
  confirmingClear.value = false
  stopTicking()
  timers.clear()
  exportFeedback.value = ''
  exportFeedbackError.value = false
  if (feedbackTimer !== undefined) {
    clearTimeout(feedbackTimer)
    feedbackTimer = undefined
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(storageKey.value)
      storageWarning.value = ''
    } catch {
      storageWarning.value = '已清空当前页面进度，但未能清除本机存储。'
    }
  }
}

function ensureTimer(step: BenchStepItem): TimerState {
  const ms = durationMs(step)
  const existing = timers.get(step.id)
  if (existing) {
    if (existing.status === 'idle' && existing.durationMs !== ms) {
      existing.durationMs = ms
      existing.remainingMs = ms
    }
    return existing
  }
  const fresh: TimerState = {
    durationMs: ms,
    remainingMs: ms,
    deadline: null,
    status: 'idle'
  }
  timers.set(step.id, fresh)
  return timers.get(step.id) ?? fresh
}

function timerStatus(step: BenchStepItem): TimerStatus {
  return timers.get(step.id)?.status ?? 'idle'
}

function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  const two = (value: number) => String(value).padStart(2, '0')
  return hours > 0
    ? `${two(hours)}:${two(minutes)}:${two(secs)}`
    : `${two(minutes)}:${two(secs)}`
}

function timerDisplay(step: BenchStepItem): string {
  const state = timers.get(step.id)
  const remainingMs = state ? state.remainingMs : durationMs(step)
  return formatDuration(Math.ceil(Math.max(0, remainingMs) / 1000))
}

function startTimer(step: BenchStepItem) {
  const state = ensureTimer(step)
  if (state.status === 'running') return
  const duration = durationMs(step)
  if (duration <= 0) return
  if (state.status === 'done' || state.remainingMs <= 0) {
    state.durationMs = duration
    state.remainingMs = duration
  }
  state.deadline = Date.now() + state.remainingMs
  state.status = 'running'
  ensureStarted()
  saveProgress()
  primeAudio()
  syncTicking()
}

function pauseTimer(step: BenchStepItem) {
  const state = timers.get(step.id)
  if (!state || state.status !== 'running') return
  const remaining = state.deadline === null
    ? state.remainingMs
    : state.deadline - Date.now()
  if (remaining <= 0) {
    finishTimer(state)
  } else {
    state.remainingMs = remaining
    state.deadline = null
    state.status = 'paused'
  }
  syncTicking()
}

function resetTimer(step: BenchStepItem) {
  const state = ensureTimer(step)
  const duration = durationMs(step)
  state.durationMs = duration
  state.remainingMs = duration
  state.deadline = null
  state.status = 'idle'
  syncTicking()
}

function finishTimer(state: TimerState) {
  if (state.status === 'done') return
  state.remainingMs = 0
  state.deadline = null
  state.status = 'done'
  playCompletionBeep()
}

function tickTimers() {
  const now = Date.now()
  let hasRunning = false
  for (const state of timers.values()) {
    if (state.status !== 'running') continue
    if (state.deadline === null) {
      state.deadline = now + state.remainingMs
    }
    const remaining = state.deadline - now
    if (remaining <= 0) {
      finishTimer(state)
    } else {
      state.remainingMs = remaining
      hasRunning = true
    }
  }
  if (!hasRunning) stopTicking()
}

function syncTicking() {
  let hasRunning = false
  for (const state of timers.values()) {
    if (state.status === 'running') {
      hasRunning = true
      break
    }
  }
  if (hasRunning) {
    if (tickHandle === undefined) tickHandle = setInterval(tickTimers, 250)
  } else {
    stopTicking()
  }
}

function stopTicking() {
  if (tickHandle !== undefined) {
    clearInterval(tickHandle)
    tickHandle = undefined
  }
}

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined' || typeof window.AudioContext !== 'function') return null
    if (!audioContext || audioContext.state === 'closed') {
      audioContext = new window.AudioContext()
    }
    return audioContext
  } catch {
    audioContext = null
    return null
  }
}

function primeAudio() {
  if (muted.value) return
  try {
    const context = getAudioContext()
    if (context && context.state === 'suspended') {
      void context.resume().catch(() => undefined)
    }
  } catch {
    // Audio is optional; browser restrictions must never interrupt timer controls.
  }
}

function playCompletionBeep() {
  if (muted.value) return
  try {
    const context = getAudioContext()
    if (!context) return
    if (context.state === 'suspended') {
      void context.resume().catch(() => undefined)
    }
    const startAt = context.currentTime
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(660, startAt)
    gain.gain.setValueAtTime(0.0001, startAt)
    gain.gain.exponentialRampToValueAtTime(0.07, startAt + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.55)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.onended = () => {
      try {
        oscillator.disconnect()
        gain.disconnect()
      } catch {
        // Nodes may already be disconnected after context cleanup.
      }
    }
    oscillator.start(startAt)
    oscillator.stop(startAt + 0.6)
  } catch {
    // Blocked or unavailable audio must never throw or block timer completion.
  }
}

function closeAudioContext() {
  const context = audioContext
  audioContext = null
  if (!context) return
  try {
    void context.close().catch(() => undefined)
  } catch {
    // Context may already be closed.
  }
}

function toggleMuted() {
  muted.value = !muted.value
  if (!muted.value) primeAudio()
}

function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return '未记录'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return typeof value === 'string' ? value : '未记录'
  }
  return date.toLocaleString('zh-CN', { hour12: false })
}

function oneLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function buildExportMarkdown(): string {
  const exportTime = new Date()
  const lines: string[] = [
    `# ${heading.value}｜实验记录`,
    '',
    `- 流程标题：${heading.value}`,
    `- 流程 ID：${props.protocolId}`,
    `- 开始时间：${formatDateTime(startedAt.value)}`,
    `- 导出时间：${formatDateTime(exportTime)}`,
    `- 完成进度：${completedCount.value} / ${totalCount.value} 步（${progressPercent.value}%）`,
    '',
    '## 已完成步骤'
  ]

  const completedEntries = normalizedSteps.value.filter(entry => completed.has(entry.step.id))
  if (completedEntries.length === 0) {
    lines.push('- （无）')
  } else {
    for (const entry of completedEntries) {
      const finishedAt = completed.get(entry.step.id)
      const stage = entry.stageLabel ? `（${oneLine(entry.stageLabel)}）` : ''
      const safeStop = entry.step.safeStop ? '【安全停顿点】' : ''
      lines.push(`- [x] ${entry.number}. ${oneLine(entry.step.title)}${stage}${safeStop} — 完成时间：${formatDateTime(finishedAt)}`)
    }
  }

  lines.push('', '## 未完成步骤')
  const pendingEntries = normalizedSteps.value.filter(entry => !completed.has(entry.step.id))
  if (pendingEntries.length === 0) {
    lines.push('- （无）')
  } else {
    for (const entry of pendingEntries) {
      const stage = entry.stageLabel ? `（${oneLine(entry.stageLabel)}）` : ''
      lines.push(`- [ ] ${entry.number}. ${oneLine(entry.step.title)}${stage}`)
    }
  }

  lines.push('', '## 操作记录与备注', '', operatorNote.value.trim() || '（无）')
  return `${lines.join('\n')}\n`
}

function showExportFeedback(message: string, isError: boolean) {
  if (disposed) return
  exportFeedback.value = message
  exportFeedbackError.value = isError
  if (feedbackTimer !== undefined) clearTimeout(feedbackTimer)
  feedbackTimer = setTimeout(() => {
    exportFeedback.value = ''
    feedbackTimer = undefined
  }, isError ? 4500 : 2500)
}

function copyWithTextarea(text: string): boolean {
  const previousFocus = document.activeElement
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.readOnly = true
  textarea.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none'
  document.body.appendChild(textarea)
  try {
    textarea.select()
    return document.execCommand('copy')
  } finally {
    textarea.remove()
    if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true })
  }
}

async function copyExportRecord() {
  if (copying.value) return
  copying.value = true
  const text = buildExportMarkdown()
  let copied = false
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      copied = true
    }
  } catch {
    copied = false
  }
  if (!copied) {
    try {
      copied = copyWithTextarea(text)
    } catch {
      copied = false
    }
  }
  if (disposed) return
  copying.value = false
  showExportFeedback(
    copied
      ? '实验记录已复制到剪贴板。'
      : '复制失败，请检查剪贴板权限，或改用“下载 .md”。',
    !copied
  )
}

function downloadExportRecord() {
  const now = new Date()
  const text = buildExportMarkdown()
  const safeId = props.protocolId
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'protocol'
  const stamp = now.toISOString().replace(/[:.]/g, '-')
  const anchor = document.createElement('a')
  let url = ''
  try {
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' })
    url = URL.createObjectURL(blob)
    anchor.href = url
    anchor.download = `bench-log-${safeId}-${stamp}.md`
    anchor.style.display = 'none'
    document.body.appendChild(anchor)
    anchor.click()
    showExportFeedback('实验记录已开始下载（.md）。', false)
  } catch {
    showExportFeedback('下载失败，请尝试复制记录文本。', true)
  } finally {
    anchor.remove()
    if (url) URL.revokeObjectURL(url)
  }
}

onMounted(() => {
  if (typeof window === 'undefined') return
  try {
    const raw = window.localStorage.getItem(storageKey.value)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (isRecord(parsed)) {
        if (typeof parsed.startedAt === 'string') startedAt.value = parsed.startedAt
        if (typeof parsed.operatorNote === 'string') operatorNote.value = parsed.operatorNote
        if (isRecord(parsed.checked)) {
          const validIds = new Set(props.steps.map(step => step.id))
          for (const [id, finishedAt] of Object.entries(parsed.checked)) {
            if (validIds.has(id) && typeof finishedAt === 'string') completed.set(id, finishedAt)
          }
        }
      }
    }
  } catch {
    storageWarning.value = '未能读取本机保存的进度，已从空白进度开始。'
  } finally {
    hydrated = true
  }
})

onBeforeUnmount(() => {
  disposed = true
  hydrated = false
  stopTicking()
  closeAudioContext()
  if (feedbackTimer !== undefined) {
    clearTimeout(feedbackTimer)
    feedbackTimer = undefined
  }
})
</script>

<template>
  <section class="bench-steps" :class="{ 'is-bench-mode': benchMode }" :aria-label="heading">
    <header class="bench-header">
      <div class="bench-heading">
        <h2 class="bench-title">{{ heading }}</h2>
        <p class="bench-protocol-id">流程 ID：{{ protocolId }}</p>
      </div>
      <div class="bench-tools">
        <button
          type="button"
          class="bench-btn bench-toggle"
          :class="{ 'is-active': benchMode }"
          :aria-pressed="benchMode"
          @click="benchMode = !benchMode"
        >
          实验台大字防误触模式
          <span class="toggle-state">{{ benchMode ? '已开启' : '未开启' }}</span>
        </button>
        <button
          type="button"
          class="bench-btn sound-toggle"
          :aria-pressed="muted"
          :title="muted ? '静音 / 提示音：当前静音' : '静音 / 提示音：当前播放提示音'"
          @click="toggleMuted"
        >
          {{ muted ? '静音：开' : '提示音：开' }}
        </button>
      </div>
    </header>

    <div class="progress-block">
      <div class="progress-meta">
        <span aria-live="polite">已完成 {{ completedCount }} / {{ totalCount }} 步</span>
        <span class="progress-percent">{{ progressPercent }}%</span>
      </div>
      <div
        class="progress-track"
        role="progressbar"
        aria-label="实验进度"
        :aria-valuemin="0"
        :aria-valuemax="totalCount"
        :aria-valuenow="completedCount"
        :aria-valuetext="`已完成 ${completedCount} / ${totalCount} 步`"
      >
        <div class="progress-fill" :style="{ width: `${progressPercent}%` }"></div>
      </div>
    </div>

    <p v-if="storageWarning" class="inline-message" role="status">{{ storageWarning }}</p>

    <div v-if="normalizedSteps.length > 0" class="steps-list">
      <template v-for="entry in normalizedSteps" :key="entry.step.id">
        <div v-if="entry.showStage" class="stage-divider">
          <h3 class="stage-title">{{ entry.stageLabel }}</h3>
        </div>

        <article
          class="step-card"
          :class="{
            'is-checked': isCompleted(entry.step.id),
            'is-safe-stop': entry.step.safeStop
          }"
        >
          <label class="check-target">
            <input
              type="checkbox"
              class="step-checkbox"
              :checked="isCompleted(entry.step.id)"
              :aria-label="`第 ${entry.number} 步：${entry.step.title}`"
              :title="isCompleted(entry.step.id) ? '取消完成标记' : '标记为已完成'"
              @change="toggleStep(entry.step.id, $event)"
            />
          </label>

          <div class="step-content">
            <div class="step-heading">
              <h4 class="step-title">
                <span class="step-index">{{ entry.number }}.</span>
                {{ entry.step.title }}
              </h4>
              <div class="step-badges">
                <span v-if="entry.step.safeStop" class="badge safe-stop-badge">安全停顿点</span>
                <span v-if="isCompleted(entry.step.id)" class="badge done-badge">已完成</span>
              </div>
            </div>

            <p class="step-detail">{{ entry.step.detail }}</p>

            <aside v-if="entry.step.tip" class="bench-tip">
              <strong>实验提示</strong>
              <span>{{ entry.step.tip }}</span>
            </aside>

            <div
              v-if="entry.timerMs > 0"
              class="timer-panel"
              :class="{
                'is-running': timerStatus(entry.step) === 'running',
                'is-finished': timerStatus(entry.step) === 'done'
              }"
            >
              <div class="timer-info">
                <span class="timer-label">{{ timerLabel(entry.step) }}</span>
                <span
                  class="timer-display"
                  role="timer"
                  :aria-label="`${timerLabel(entry.step)}剩余时间 ${timerDisplay(entry.step)}`"
                >{{ timerDisplay(entry.step) }}</span>
                <span
                  v-if="timerStatus(entry.step) === 'done'"
                  class="timer-finished-badge"
                  role="status"
                >计时完成</span>
              </div>
              <div class="timer-controls">
                <button
                  type="button"
                  class="bench-btn bench-btn--primary"
                  :disabled="timerStatus(entry.step) === 'running'"
                  @click="startTimer(entry.step)"
                >开始</button>
                <button
                  type="button"
                  class="bench-btn"
                  :disabled="timerStatus(entry.step) !== 'running'"
                  @click="pauseTimer(entry.step)"
                >暂停</button>
                <button
                  type="button"
                  class="bench-btn"
                  :disabled="timerStatus(entry.step) === 'idle'"
                  @click="resetTimer(entry.step)"
                >重置</button>
              </div>
            </div>
          </div>
        </article>
      </template>
    </div>
    <p v-else class="inline-message">暂未提供实验步骤。</p>

    <footer class="bench-footer">
      <label class="note-field">
        <span class="note-label">操作记录 / 批次备注</span>
        <textarea
          class="note-input"
          rows="4"
          placeholder="记录样本批次、试剂批号、异常现象或时间偏差等…"
          :value="operatorNote"
          @input="handleNoteInput"
        ></textarea>
      </label>

      <div class="session-actions">
        <div v-if="confirmingClear" class="clear-confirm" role="group" aria-label="确认清空本次进度">
          <span class="confirm-text">确认清空本次进度？勾选、计时与备注都将重置。</span>
          <button type="button" class="bench-btn bench-btn--confirm" @click="clearProgress">确认清空</button>
          <button type="button" class="bench-btn" @click="cancelClear">取消</button>
        </div>
        <button v-else type="button" class="bench-btn" @click="beginClear">清空本次进度</button>
      </div>

      <section class="export-panel" aria-label="一键导出实验记录">
        <h3 class="export-title">一键导出实验记录</h3>
        <p class="export-hint">包含流程标题、开始与导出时间、完成进度、逐步完成时间以及操作备注。</p>
        <div class="export-actions">
          <button
            type="button"
            class="bench-btn bench-btn--primary"
            :disabled="copying"
            @click="copyExportRecord"
          >{{ copying ? '复制中…' : '复制记录文本' }}</button>
          <button type="button" class="bench-btn" @click="downloadExportRecord">下载 .md</button>
        </div>
        <p
          v-if="exportFeedback"
          class="inline-message export-feedback"
          :class="{ 'is-error': exportFeedbackError }"
          :role="exportFeedbackError ? 'alert' : 'status'"
        >{{ exportFeedback }}</p>
      </section>
    </footer>
  </section>
</template>

<style scoped>
.bench-steps {
  --bench-font-size: 1rem;
  --bench-title-size: 1.5rem;
  --bench-step-title-size: 1.06rem;
  --bench-padding: 0.95rem;
  --bench-gap: 0.85rem;
  --bench-check-size: 28px;
  --bench-control-min: 44px;

  margin: 1.5rem 0;
  padding: clamp(1rem, 2.4vw, 1.5rem);
  border: 1px solid var(--vp-c-border);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: var(--bench-font-size);
  line-height: 1.65;
}

.bench-steps.is-bench-mode {
  --bench-font-size: 1.125rem;
  --bench-title-size: 1.85rem;
  --bench-step-title-size: 1.3rem;
  --bench-padding: 1.25rem;
  --bench-gap: 1.25rem;
  --bench-check-size: 44px;
  --bench-control-min: 52px;

  padding: clamp(1.1rem, 2.8vw, 1.75rem);
  border: 2px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  line-height: 1.75;
}

.bench-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.9rem 1rem;
}

.bench-heading {
  min-width: 0;
}

.bench-title {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: var(--bench-title-size);
  font-weight: 700;
  line-height: 1.35;
  color: var(--vp-c-text-1);
}

.bench-protocol-id {
  margin: 0.3rem 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.85em;
  overflow-wrap: anywhere;
}

.bench-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
}

.toggle-state {
  display: inline-block;
  margin-left: 0.35rem;
  padding: 0.06rem 0.4rem;
  border: 1px solid currentColor;
  border-radius: 999px;
  font-size: 0.78em;
  line-height: 1.4;
  white-space: nowrap;
}

.bench-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: var(--bench-control-min);
  padding: 0.5rem 0.9rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  line-height: 1.35;
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.bench-btn:hover:not(:disabled) {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.bench-btn:focus-visible {
  outline: 3px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.bench-btn:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.bench-btn--primary {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
}

.bench-btn--primary:hover:not(:disabled) {
  color: var(--vp-c-bg);
  opacity: 0.88;
}

.bench-btn--confirm {
  border-color: var(--vp-c-text-1);
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
}

.bench-btn--confirm:hover:not(:disabled) {
  color: var(--vp-c-bg);
  opacity: 0.86;
}

.bench-toggle.is-active {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
}

.bench-toggle.is-active:hover:not(:disabled) {
  color: var(--vp-c-bg);
  opacity: 0.9;
}

.sound-toggle[aria-pressed="true"] {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
}

.bench-steps.is-bench-mode .bench-btn {
  padding: 0.7rem 1.05rem;
  border-width: 2px;
  font-size: 1.02rem;
}

.progress-block {
  margin-top: 1.1rem;
}

.progress-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.35rem 0.75rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.progress-percent {
  color: var(--vp-c-brand-1);
  font-variant-numeric: tabular-nums;
}

.progress-track {
  margin-top: 0.5rem;
  height: 10px;
  border-radius: 999px;
  background: var(--vp-c-border);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: var(--vp-c-brand-1);
  transition: width 0.25s ease;
}

.bench-steps.is-bench-mode .progress-track {
  height: 14px;
}

.steps-list {
  margin-top: 0.5rem;
}

.stage-divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: calc(var(--bench-gap) * 1.4);
}

.stage-divider::after {
  content: '';
  flex: 1 1 auto;
  min-width: 1rem;
  height: 2px;
  border-radius: 999px;
  background: var(--vp-c-border);
}

.stage-title {
  flex: 0 1 auto;
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 1em;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: 0.01em;
  color: var(--vp-c-brand-1);
}

.step-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: 0.85rem;
  align-items: start;
  margin-top: var(--bench-gap);
  padding: var(--bench-padding);
  border: 1px solid var(--vp-c-border);
  border-radius: 12px;
  background: var(--vp-c-bg);
  transition: border-color 0.18s ease, background-color 0.18s ease;
}

.step-card.is-safe-stop {
  border-left: 4px solid var(--vp-c-brand-1);
}

.step-card.is-checked {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-bg-soft);
}

.bench-steps.is-bench-mode .step-card {
  border-width: 2px;
  border-color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
}

.bench-steps.is-bench-mode .step-card.is-safe-stop {
  border-left-width: 6px;
  border-left-color: var(--vp-c-brand-1);
}

.bench-steps.is-bench-mode .step-card.is-checked {
  border-color: var(--vp-c-brand-1);
}

.check-target {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  border-radius: 10px;
  cursor: pointer;
}

.bench-steps.is-bench-mode .check-target {
  min-width: var(--bench-control-min);
  min-height: var(--bench-control-min);
}

.step-checkbox {
  width: var(--bench-check-size);
  height: var(--bench-check-size);
  margin: 0;
  accent-color: var(--vp-c-brand-1);
  cursor: pointer;
}

.step-checkbox:focus-visible {
  outline: 3px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.step-content {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  min-width: 0;
}

.step-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.65rem;
}

.step-title {
  flex: 1 1 12rem;
  margin: 0;
  padding: 0;
  border: 0;
  font-size: var(--bench-step-title-size);
  font-weight: 700;
  line-height: 1.45;
  color: var(--vp-c-text-1);
  overflow-wrap: anywhere;
}

.step-index {
  color: var(--vp-c-brand-1);
  font-variant-numeric: tabular-nums;
}

.step-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 0.14rem 0.55rem;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 0.76em;
  font-weight: 700;
  line-height: 1.5;
  white-space: nowrap;
}

.safe-stop-badge {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
}

.done-badge {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
}

.bench-steps.is-bench-mode .badge {
  border-width: 2px;
}

.step-detail {
  margin: 0;
  color: var(--vp-c-text-1);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.bench-tip {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  margin: 0;
  padding: 0.65rem 0.8rem;
  border-left: 3px solid var(--vp-c-brand-1);
  border-radius: 0 8px 8px 0;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.93em;
}

.step-card.is-checked .bench-tip {
  background: var(--vp-c-bg);
}

.bench-steps.is-bench-mode .bench-tip {
  border-left-width: 4px;
  background: var(--vp-c-bg);
  font-size: 0.95em;
}

.bench-tip strong {
  color: var(--vp-c-brand-1);
  font-size: 0.9em;
  letter-spacing: 0.02em;
}

.timer-panel {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem 0.9rem;
  padding: 0.7rem 0.85rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 10px;
  background: var(--vp-c-bg);
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.timer-panel.is-running {
  border-color: var(--vp-c-brand-1);
}

.timer-panel.is-finished {
  border: 2px solid var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-1);
  animation: bench-timer-finished 1s ease-in-out 2;
}

@keyframes bench-timer-finished {
  0%,
  100% {
    box-shadow: 0 0 0 2px var(--vp-c-brand-1);
  }
  50% {
    box-shadow: 0 0 0 5px var(--vp-c-brand-1);
  }
}

.timer-info {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.4rem 0.75rem;
  min-width: 0;
}

.timer-label {
  color: var(--vp-c-text-2);
  font-weight: 600;
}

.timer-display {
  color: var(--vp-c-text-1);
  font-size: 1.45em;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.03em;
  font-variant-numeric: tabular-nums;
}

.timer-panel.is-running .timer-display,
.timer-panel.is-finished .timer-display {
  color: var(--vp-c-brand-1);
}

.timer-finished-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.12rem 0.5rem;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 999px;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  font-size: 0.76em;
  font-weight: 700;
  line-height: 1.5;
  white-space: nowrap;
}

.timer-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.bench-steps.is-bench-mode .timer-panel {
  padding: 0.95rem 1rem;
  border-width: 2px;
}

.bench-steps.is-bench-mode .timer-panel.is-finished {
  border-width: 3px;
}

.bench-steps.is-bench-mode .timer-display {
  font-size: 1.75em;
}

.bench-footer {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1.35rem;
  padding-top: 1.1rem;
  border-top: 1px solid var(--vp-c-border);
}

.note-field {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.note-label {
  color: var(--vp-c-text-1);
  font-weight: 700;
}

.note-input {
  box-sizing: border-box;
  width: 100%;
  min-height: 96px;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
  line-height: 1.65;
  resize: vertical;
}

.note-input::placeholder {
  color: var(--vp-c-text-2);
  opacity: 0.85;
}

.note-input:focus-visible {
  outline: 3px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.bench-steps.is-bench-mode .note-input {
  min-height: 132px;
  padding: 0.95rem 1rem;
  border-width: 2px;
  font-size: 1.05em;
}

.session-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.clear-confirm {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 10px;
  background: var(--vp-c-bg);
}

.confirm-text {
  color: var(--vp-c-text-1);
  font-weight: 600;
}

.export-panel {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  padding: 0.9rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 12px;
  background: var(--vp-c-bg);
}

.bench-steps.is-bench-mode .export-panel {
  padding: 1.1rem;
  border-width: 2px;
  background: var(--vp-c-bg-soft);
}

.export-title {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 1.08em;
  font-weight: 700;
  line-height: 1.4;
  color: var(--vp-c-text-1);
}

.export-hint {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 0.9em;
}

.export-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.inline-message {
  margin: 0.75rem 0 0;
  padding: 0.55rem 0.75rem;
  border-left: 3px solid var(--vp-c-brand-1);
  border-radius: 0 8px 8px 0;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 0.92em;
  overflow-wrap: anywhere;
}

.export-feedback {
  margin: 0;
}

.export-feedback.is-error {
  border-left-color: var(--vp-c-text-1);
}

@media (max-width: 640px) {
  .bench-steps,
  .bench-steps.is-bench-mode {
    padding: 0.95rem;
    border-radius: 14px;
  }

  .bench-header {
    flex-direction: column;
    align-items: stretch;
  }

  .bench-tools {
    width: 100%;
  }

  .bench-tools .bench-btn {
    flex: 1 1 100%;
  }

  .step-card {
    column-gap: 0.65rem;
    padding: 0.85rem;
  }

  .bench-steps.is-bench-mode .step-card {
    padding: 1rem;
  }

  .export-actions .bench-btn,
  .session-actions .bench-btn {
    flex: 1 1 auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bench-btn,
  .step-card,
  .progress-fill,
  .timer-panel {
    transition: none;
  }

  .timer-panel.is-finished {
    animation: none;
  }
}
</style>
