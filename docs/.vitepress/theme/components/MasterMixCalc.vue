<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

export interface MasterMixReagent {
  name: string
  perReaction: number
  unit?: string
  note?: string
  perTubeOnly?: boolean
}

export interface MasterMixCalcProps {
  title?: string
  reagents: MasterMixReagent[]
  defaultSamples?: number
  defaultOverage?: number
  defaultExtraReactions?: number
  decimals?: number
  hint?: string
}

const props = withDefaults(defineProps<MasterMixCalcProps>(), {
  defaultSamples: 8,
  defaultOverage: 10,
  defaultExtraReactions: 0,
  decimals: 2
})

function normalize(value: string | number, min: number, integer = true) {
  const number = Number(value)
  return Number.isFinite(number) ? Math.max(min, integer ? Math.trunc(number) : number) : min
}

const sampleInput = ref<string | number>(normalize(props.defaultSamples, 1))
const overageInput = ref<string | number>(normalize(props.defaultOverage, 0, false))
const extraInput = ref<string | number>(normalize(props.defaultExtraReactions, 0))
const samples = computed(() => normalize(sampleInput.value, 1))
const overage = computed(() => normalize(overageInput.value, 0, false))
const extraReactions = computed(() => normalize(extraInput.value, 0))
const effectiveN = computed(() => (samples.value + extraReactions.value) * (1 + overage.value / 100))
const heading = computed(() => props.title || '预混液配液计算器')
const precision = computed(() => Math.min(100, normalize(props.decimals, 0)))
const overagePresets = [0, 10, 15]
const extraPresets = [0, 1, 2]
const separateLabel = '逐管单独加入（不入预混液）'

const rows = computed(() => props.reagents.map(reagent => ({
  ...reagent,
  unit: reagent.unit?.trim() || 'µL',
  total: reagent.perReaction * (reagent.perTubeOnly ? samples.value : effectiveN.value)
})))
const primaryUnit = computed(() => rows.value[0]?.unit ?? 'µL')
const hasMixedUnits = computed(() => rows.value.some(row => row.unit !== primaryUnit.value))
const singleTotal = computed(() => rows.value.reduce(
  (sum, row) => row.unit === primaryUnit.value ? sum + row.perReaction : sum, 0
))
const pooledByUnit = computed(() => {
  const totals = new Map<string, number>()
  for (const row of rows.value) {
    if (!row.perTubeOnly) totals.set(row.unit, (totals.get(row.unit) ?? 0) + row.perReaction)
  }
  return totals
})

function volume(value: number, unit: string) {
  return `${value.toFixed(precision.value)} ${unit}`
}

function pooledVolume(multiplier: number) {
  return Array.from(pooledByUnit.value, ([unit, perTube]) => volume(perTube * multiplier, unit))
    .join('；') || volume(0, primaryUnit.value)
}

const multiplierText = computed(() => String(Number(effectiveN.value.toPrecision(12))))

function reset() {
  sampleInput.value = normalize(props.defaultSamples, 1)
  overageInput.value = normalize(props.defaultOverage, 0, false)
  extraInput.value = normalize(props.defaultExtraReactions, 0)
}

function checklist() {
  const pooled = rows.value.filter(row => !row.perTubeOnly)
  const separate = rows.value.filter(row => row.perTubeOnly)
  return [
    `${heading.value}｜配液清单`,
    `本地时间：${new Date().toLocaleString('zh-CN', { hour12: false })}`,
    `样本数 N：${samples.value}；额外备管数：${extraReactions.value}；损耗余量：${overage.value}%`,
    `有效倍数：${multiplierText.value}×`,
    '',
    '预混液',
    ...(pooled.length ? pooled.map(row => `- ${row.name}：${volume(row.total, row.unit)}`) : ['- 无']),
    `预混液总量：${pooledVolume(effectiveN.value)}`,
    `预混液单管分装量：${pooledVolume(1)}`,
    '',
    `${separateLabel}；参考总量仅按 N 支样本计算`,
    ...(separate.length ? separate.map(row =>
      `- ${row.name}：${volume(row.perReaction, row.unit)}/管；参考总量 ${volume(row.total, row.unit)}`
    ) : ['- 无'])
  ].join('\n')
}

function copyWithTextarea(text: string) {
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

const copyStatus = ref('')
const copying = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined
let disposed = false

async function copyChecklist() {
  if (copying.value) return
  copying.value = true
  copyStatus.value = ''
  clearTimeout(copyTimer)
  const text = checklist()

  let copied = false
  try {
    await navigator.clipboard.writeText(text)
    copied = true
  } catch {
    if (!disposed) {
      try {
        copied = copyWithTextarea(text)
      } catch {
        copied = false
      }
    }
  }

  if (disposed) return
  copying.value = false
  copyStatus.value = copied ? '已复制' : '复制失败，请检查浏览器的剪贴板权限。'
  if (copied) copyTimer = setTimeout(() => { copyStatus.value = '' }, 2000)
}

onBeforeUnmount(() => {
  disposed = true
  clearTimeout(copyTimer)
})
</script>

<template>
  <section class="master-mix" :aria-label="heading">
    <header class="mix-header">
      <strong>{{ heading }}</strong>
      <span class="multiplier">有效倍数 <b>{{ multiplierText }}×</b></span>
    </header>

    <div class="mix-controls">
      <fieldset>
        <legend>样本数 N</legend>
        <div class="mix-buttons">
          <button type="button" aria-label="减少样本数" :disabled="samples <= 1" @click="sampleInput = samples - 1">−</button>
          <input v-model.number="sampleInput" type="number" min="1" step="1" aria-label="样本数 N" @blur="sampleInput = samples">
          <button type="button" aria-label="增加样本数" @click="sampleInput = samples + 1">+</button>
        </div>
      </fieldset>

      <fieldset>
        <legend>损耗余量 %</legend>
        <div class="mix-buttons">
          <input v-model.number="overageInput" type="number" min="0" step="any" aria-label="损耗余量 %" @blur="overageInput = overage">
          <button v-for="preset in overagePresets" :key="preset" type="button" :aria-pressed="overage === preset" @click="overageInput = preset">+{{ preset }}%</button>
        </div>
      </fieldset>

      <fieldset>
        <legend>额外备管数</legend>
        <div class="mix-buttons">
          <input v-model.number="extraInput" type="number" min="0" step="1" aria-label="额外备管数" @blur="extraInput = extraReactions">
          <button v-for="preset in extraPresets" :key="preset" type="button" :aria-pressed="extraReactions === preset" @click="extraInput = preset">+{{ preset }}</button>
        </div>
      </fieldset>
    </div>

    <div class="mix-scroll" tabindex="0" role="region" :aria-label="`${heading}：配液用量表`">
      <table class="mix-table">
        <thead>
          <tr>
            <th scope="col">组分名称</th>
            <th scope="col">单管体积 (1×)</th>
            <th scope="col">总配液量 (N + 余量)</th>
            <th scope="col">备注</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in rows" :key="index">
            <th scope="row">{{ row.name }}</th>
            <td class="mix-volume">{{ volume(row.perReaction, row.unit) }}</td>
            <td class="mix-volume">
              {{ volume(row.total, row.unit) }}
              <small v-if="row.perTubeOnly">仅供参考（N × 单管）</small>
            </td>
            <td>
              <span v-if="row.perTubeOnly" class="separate-badge">{{ separateLabel }}</span>
              <span v-if="row.note" class="mix-note">{{ row.note }}</span>
              <span v-else-if="!row.perTubeOnly">—</span>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">单管总量 (1×)</th>
            <td class="mix-volume">{{ volume(singleTotal, primaryUnit) }}</td>
            <td>—</td>
            <td>{{ hasMixedUnits ? `仅合计 ${primaryUnit}；不同单位不相加` : '含逐管加入项' }}</td>
          </tr>
          <tr>
            <th scope="row">预混液</th>
            <td class="mix-volume">{{ pooledVolume(1) }}<small>单管分装量</small></td>
            <td class="mix-volume">{{ pooledVolume(effectiveN) }}<small>预混液总量</small></td>
            <td>不含逐管加入项</td>
          </tr>
        </tfoot>
      </table>
    </div>

    <p v-if="hint" class="mix-hint">{{ hint }}</p>
    <div class="mix-actions">
      <button type="button" class="mix-copy" :disabled="copying" @click="copyChecklist">一键复制配液清单</button>
      <button type="button" @click="reset">重置</button>
      <span class="copy-status" role="status">{{ copyStatus }}</span>
    </div>
  </section>
</template>

<style scoped>
.master-mix {
  margin: 1.5rem 0;
  padding: clamp(0.75rem, 3vw, 1.25rem);
  border: 1px solid var(--vp-c-border);
  border-top: 3px solid var(--vp-c-brand-1);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  overflow-wrap: anywhere;
}

.mix-header, .mix-buttons, .mix-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.mix-header {
  justify-content: space-between;
  margin-bottom: 1rem;
}

.mix-header strong { font-size: 1.15rem; }
.multiplier { color: var(--vp-c-brand-1); font-variant-numeric: tabular-nums; }

.mix-controls {
  display: flex;
  flex-wrap: wrap;
  column-gap: 1.25rem;
  row-gap: 0.75rem;
}

.mix-controls fieldset { min-width: 0; }
.mix-controls legend { margin-bottom: 0.3rem; font-weight: 600; }

.master-mix button, .master-mix input {
  min-height: 2.5rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}

.master-mix button { min-width: 2.5rem; padding: 0.25rem 0.6rem; }
.master-mix input { width: 5rem; padding: 0.25rem 0.45rem; font-variant-numeric: tabular-nums; }
.master-mix button:disabled { opacity: 0.55; cursor: not-allowed; }
.master-mix button:hover:not(:disabled) { border-color: var(--vp-c-brand-1); }
.master-mix button[aria-pressed='true'], .master-mix .mix-copy {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.master-mix :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }

.mix-scroll {
  margin: 1rem 0;
  overflow-x: auto;
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
}

.master-mix .mix-table {
  display: table;
  width: 100%;
  min-width: 32rem;
  margin: 0;
  background: var(--vp-c-bg);
}

.mix-table th, .mix-table td { text-align: start; vertical-align: top; }
.mix-table tbody th { background: transparent; }
.mix-table small, .mix-note { display: block; color: var(--vp-c-text-2); }
.mix-table tfoot tr { background: var(--vp-c-bg-soft); }
.mix-volume { font-variant-numeric: tabular-nums; }

.separate-badge {
  display: inline-block;
  padding: 0.1rem 0.5rem;
  border-radius: 6px;
  background: var(--vp-c-tip-soft);
  color: var(--vp-c-text-1);
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1.5;
}

.master-mix .mix-hint {
  margin: 0 0 1rem;
  padding: 0.6rem 0.85rem;
  border-inline-start: 3px solid var(--vp-c-brand-1);
  background: var(--vp-c-tip-soft);
}

.copy-status { color: var(--vp-c-text-2); }
</style>
