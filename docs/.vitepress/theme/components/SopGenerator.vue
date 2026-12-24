<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

export interface SopGeneratorProps {
  githubOwner?: string
  githubRepo?: string
  githubBranch?: string
}

const GITHUB_OWNER = 'MaYujing0107-plantbio'
const GITHUB_REPO = 'chrysanthemum-molbio-sop'
const GITHUB_BRANCH = 'main'
const URL_SAFE_LIMIT = 7500
const SLUG_MAX_LENGTH = 64
const TIMER_MAX_SECONDS = 86400

const props = withDefaults(defineProps<SopGeneratorProps>(), {
  githubOwner: 'MaYujing0107-plantbio',
  githubRepo: 'chrysanthemum-molbio-sop',
  githubBranch: 'main'
})

interface ReagentRow {
  id: number
  category: string
  name: string
  spec: string
  note: string
}

interface MixRow {
  id: number
  name: string
  perReaction: number | string
  unit: string
  note: string
  perTubeOnly: boolean
}

interface StepRow {
  id: number
  stage: string
  title: string
  detail: string
  timerSeconds: number | string
  timerLabel: string
  tip: string
  safeStop: boolean
}

interface TroubleshootRow {
  id: number
  symptom: string
  cause: string
  solution: string
}

let rowId = 0
function nextRowId() {
  rowId += 1
  return rowId
}

function createReagentRow(): ReagentRow {
  return { id: nextRowId(), category: '', name: '', spec: '', note: '' }
}

function createMixRow(): MixRow {
  return { id: nextRowId(), name: '', perReaction: '', unit: 'µL', note: '', perTubeOnly: false }
}

function createStepRow(): StepRow {
  return {
    id: nextRowId(),
    stage: '',
    title: '',
    detail: '',
    timerSeconds: '',
    timerLabel: '',
    tip: '',
    safeStop: false
  }
}

function createTroubleshootRow(): TroubleshootRow {
  return { id: nextRowId(), symptom: '', cause: '', solution: '' }
}

const moduleOptions = [
  { value: '01-rna-qpcr', label: '01-rna-qpcr · 核酸提取与表达分析' },
  { value: '02-cloning-vector', label: '02-cloning-vector · 基因克隆与载体构建' },
  { value: '03-regulation-assays', label: '03-regulation-assays · 蛋白定位与转录调控验证' },
  { value: '04-transformation', label: '04-transformation · 植物遗传转化体系' },
  { value: '05-bioinfo-stats', label: '05-bioinfo-stats · 生物信息预测与表型统计' }
]

const title = ref('')
const slug = ref('')
const moduleDir = ref('01-rna-qpcr')
const version = ref('v1.0.0')
const species = ref('')
const difficulty = ref('')
const maintainer = ref('')
const lastVerified = ref('')

const principle = ref('')
const safeStops = ref('')

const reagents = ref<ReagentRow[]>([createReagentRow()])

const includeMix = ref(true)
const includeMixComponent = ref(true)
const mixRows = ref<MixRow[]>([createMixRow()])

const includeStepsComponent = ref(true)
const steps = ref<StepRow[]>([createStepRow()])

const qcStandards = ref('')
const troubleshootRows = ref<TroubleshootRow[]>([createTroubleshootRow()])

const desensitized = ref(false)

const slugValue = computed(() => slug.value.trim())
const slugValid = computed(() =>
  slugValue.value.length > 0 &&
  slugValue.value.length <= SLUG_MAX_LENGTH &&
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slugValue.value)
)
const slugError = computed(() => {
  if (!slugValue.value) return ''
  if (slugValue.value.length > SLUG_MAX_LENGTH) {
    return `文件名 slug 长度不能超过 ${SLUG_MAX_LENGTH} 个字符。`
  }
  return slugValid.value
    ? ''
    : '文件名 slug 仅允许小写字母、数字与连字符，且连字符不能位于开头/结尾或连续出现。'
})

const owner = computed(() => props.githubOwner?.trim() || GITHUB_OWNER)
const repo = computed(() => props.githubRepo?.trim() || GITHUB_REPO)
const branch = computed(() => props.githubBranch?.trim() || GITHUB_BRANCH)

const filledReagentRows = computed(() => reagents.value.filter(row =>
  [row.category, row.name, row.spec, row.note].some(value => value.trim().length > 0)
))

const filledMixRows = computed(() => mixRows.value.filter(row =>
  row.name.trim().length > 0 ||
  row.note.trim().length > 0 ||
  hasRawNumber(row.perReaction)
))

const filledSteps = computed(() => steps.value.filter(row =>
  row.stage.trim().length > 0 ||
  row.title.trim().length > 0 ||
  row.detail.trim().length > 0 ||
  row.tip.trim().length > 0 ||
  row.timerLabel.trim().length > 0 ||
  hasRawNumber(row.timerSeconds) ||
  row.safeStop
))

const filledTroubleshootRows = computed(() => troubleshootRows.value.filter(row =>
  [row.symptom, row.cause, row.solution].some(value => value.trim().length > 0)
))

const mixVolumeErrors = computed(() =>
  filledMixRows.value.filter(row => parseVolume(row.perReaction) === null)
)
const stepTimerErrors = computed(() =>
  filledSteps.value.filter(row => !isValidTimerInput(row.timerSeconds))
)
const hasNumericErrors = computed(() =>
  mixVolumeErrors.value.length > 0 || stepTimerErrors.value.length > 0
)
const exportDisabled = computed(() => !desensitized.value || hasNumericErrors.value)

function parseNumber(value: number | string): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  const text = value.trim()
  if (!text) return null
  const number = Number(text)
  return Number.isFinite(number) ? number : null
}

function hasRawNumber(value: number | string): boolean {
  if (typeof value === 'number') return Number.isFinite(value)
  return value.trim().length > 0
}

function parseVolume(value: number | string): number | null {
  const number = parseNumber(value)
  return number !== null && number >= 0 ? number : null
}

function isValidTimerInput(value: number | string): boolean {
  if (!hasRawNumber(value)) return true
  const number = parseNumber(value)
  return number !== null &&
    Number.isInteger(number) &&
    number >= 0 &&
    number <= TIMER_MAX_SECONDS
}

function timerSecondsValue(value: number | string): number {
  if (!isValidTimerInput(value)) return 0
  return parseNumber(value) ?? 0
}

function volumeRowError(row: MixRow): boolean {
  const hasContent = row.name.trim().length > 0 ||
    row.note.trim().length > 0 ||
    hasRawNumber(row.perReaction)
  return hasContent && parseVolume(row.perReaction) === null
}

function stepTimerError(row: StepRow): boolean {
  return !isValidTimerInput(row.timerSeconds)
}

function oneLine(value: string): string {
  return value.replace(/\r?\n+/g, ' ').replace(/[ \t]+/g, ' ').trim()
}

function mdBody(value: string): string {
  return value
    .trim()
    .split(/\r?\n/)
    .map(line => line.replace(/^(\s*)(#{1,6})\s/, '$1\\$2 '))
    .join('\n')
}

function mdCell(value: string, fallback = '—'): string {
  const text = oneLine(value).replace(/\|/g, '\\|')
  return text || fallback
}

function inlineCode(value: string, fallback = '—'): string {
  const text = oneLine(value) || fallback
  return `\`${text.replace(/`/g, "'")}\``
}

function htmlAttr(value: string): string {
  return value
    .replace(/\r?\n/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function jsAttrString(value: string): string {
  return htmlAttr(
    value
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\r\n?|\n/g, '\\n')
  )
}

function formatSeconds(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  const two = (value: number) => String(value).padStart(2, '0')
  return hours > 0
    ? `${two(hours)}:${two(minutes)}:${two(secs)}`
    : `${two(minutes)}:${two(secs)}`
}

function buildMasterMixComponent(rows: MixRow[]): string {
  const validRows = rows.filter(row => parseVolume(row.perReaction) !== null)
  if (validRows.length === 0) return ''
  const mixTitle = title.value.trim() ? `${title.value.trim()} 反应体系` : '反应体系'
  const items = validRows.map((row) => {
    const parts = [
      `name: '${jsAttrString(row.name.trim() || '未命名组分')}'`,
      `perReaction: ${parseVolume(row.perReaction) ?? 0}`,
      `unit: '${jsAttrString(row.unit.trim() || 'µL')}'`
    ]
    if (row.note.trim()) parts.push(`note: '${jsAttrString(row.note.trim())}'`)
    if (row.perTubeOnly) parts.push('perTubeOnly: true')
    return `    { ${parts.join(', ')} }`
  })

  return [
    '<MasterMixCalc',
    `  title="${htmlAttr(mixTitle)}"`,
    '  :reagents="[',
    items.join(',\n'),
    '  ]"',
    '/>'
  ].join('\n')
}

function buildBenchStepsComponent(rows: StepRow[]): string {
  const stepsTitle = title.value.trim() ? `${title.value.trim()} 分步执行` : '实验台分步执行'
  const protocolId = slugValid.value ? slugValue.value : 'new-sop'
  const items = rows.map((row, index) => {
    const parts = [
      `id: 'step-${index + 1}'`
    ]
    if (row.stage.trim()) parts.push(`stage: '${jsAttrString(row.stage.trim())}'`)
    parts.push(`title: '${jsAttrString(row.title.trim() || `步骤 ${index + 1}`)}'`)
    parts.push(`detail: '${jsAttrString(row.detail.trim() || '（待补充操作说明）')}'`)
    const timer = timerSecondsValue(row.timerSeconds)
    if (timer > 0) {
      parts.push(`timerSeconds: ${timer}`)
      if (row.timerLabel.trim()) parts.push(`timerLabel: '${jsAttrString(row.timerLabel.trim())}'`)
    }
    if (row.tip.trim()) parts.push(`tip: '${jsAttrString(row.tip.trim())}'`)
    if (row.safeStop) parts.push('safeStop: true')
    return `    { ${parts.join(', ')} }`
  })

  return [
    '<BenchSteps',
    `  protocol-id="${htmlAttr(protocolId)}"`,
    `  title="${htmlAttr(stepsTitle)}"`,
    '  :steps="[',
    items.join(',\n'),
    '  ]"',
    '/>'
  ].join('\n')
}

const markdown = computed(() => {
  const lines: string[] = []
  const sopTitle = title.value.trim() || '未命名 SOP'
  const sopVersion = version.value.trim() || 'v1.0.0'
  const sopSpecies = species.value.trim() || '待填写'
  const sopDate = lastVerified.value.trim() || 'YYYY-MM-DD'
  const sopMaintainer = maintainer.value.trim() || '待填写'
  const sopDifficulty = difficulty.value.trim() || '待填写'

  lines.push(`# ${sopTitle}`, '')
  lines.push(`> - **版本**：${inlineCode(sopVersion)}`)
  lines.push(`> - **适用物种 / 体系**：${sopSpecies}`)
  lines.push(`> - **最后验证日期**：${inlineCode(sopDate)}`)
  lines.push(`> - **维护者 / 贡献者**：${sopMaintainer}`)
  lines.push(`> - **难度 / 耗时**：${sopDifficulty}`)
  lines.push('')

  lines.push('## 1. 实验原理与适用场景', '')
  lines.push(
    principle.value.trim()
      ? mdBody(principle.value)
      : '（待补充：简要说明该方法解决什么问题、核心原理及常见替代方案。）',
    ''
  )

  lines.push('## 2. 时间预估与安全停顿点（Safe Stopping Points）', '')
  const stoppingLines = safeStops.value.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  if (stoppingLines.length > 0) {
    for (const line of stoppingLines) {
      lines.push(/^([-*+]|\d+\.)\s/.test(line) ? line : `- ${line}`)
    }
  } else {
    lines.push('- Day 1：……（**停顿点**：……）')
  }
  lines.push('')

  lines.push('## 3. 试剂、耗材与关键仪器', '')
  lines.push('> 已验证试剂盒/型号仅供复现参考，可按实验条件替换为同类试剂。', '')
  lines.push('| 类别 | 名称 | 规格 / 浓度 / 型号（可选） | 备注 |')
  lines.push('| :--- | :--- | :--- | :--- |')
  if (filledReagentRows.value.length > 0) {
    for (const row of filledReagentRows.value) {
      lines.push(
        `| ${mdCell(row.category)} | ${mdCell(row.name, '（待补充）')} | ${mdCell(row.spec)} | ${mdCell(row.note)} |`
      )
    }
  } else {
    lines.push('| 试剂 | （待补充） | — | — |')
  }
  lines.push('')

  lines.push('## 4. 反应体系配制（可嵌入一个或多个 `<MasterMixCalc />`）', '')
  if (!includeMix.value) {
    lines.push('（本节暂未启用，可按需补充反应体系。）', '')
  } else if (filledMixRows.value.length === 0) {
    lines.push('（待补充：请在生成器中填写单反应体系组分。）', '')
  } else {
    lines.push('| 组分名称 | 单管体积 (`1×`) | 备注 |')
    lines.push('| :--- | :--- | :--- |')
    for (const row of filledMixRows.value) {
      const volume = parseVolume(row.perReaction)
      const amountCell = volume === null
        ? '（待填写体积）'
        : inlineCode(`${volume} ${row.unit.trim() || 'µL'}`)
      const noteParts: string[] = []
      if (row.perTubeOnly) noteParts.push('逐管单独加入（不入预混液）')
      if (row.note.trim()) noteParts.push(row.note.trim())
      lines.push(
        `| ${mdCell(row.name, '（未命名组分）')} | ${mdCell(amountCell)} | ${mdCell(noteParts.join('；'))} |`
      )
    }
    lines.push('')
    if (includeMixComponent.value) {
      const component = buildMasterMixComponent(filledMixRows.value)
      if (component) lines.push(component, '')
    }
  }

  lines.push('## 5. 分步操作流程（可嵌入 `<BenchSteps />`）', '')
  if (filledSteps.value.length === 0) {
    lines.push('1. **待补充**：请填写分步操作流程。', '')
  } else {
    filledSteps.value.forEach((row, index) => {
      const stepTitle = oneLine(row.title) || `步骤 ${index + 1}`
      const stepDetailLines = row.detail.trim()
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(Boolean)
      const stepDetail = stepDetailLines.length > 0
        ? stepDetailLines.join('<br>')
        : '（待补充操作说明）'
      const tags: string[] = []
      if (row.safeStop) tags.push('安全停顿点')
      const timer = timerSecondsValue(row.timerSeconds)
      if (timer > 0) {
        const label = oneLine(row.timerLabel)
        tags.push(label ? `计时：${label}（${formatSeconds(timer)}）` : `计时：${formatSeconds(timer)}`)
      }
      const suffix = tags.length > 0 ? `（${tags.join('；')}）` : ''
      lines.push(`${index + 1}. **${stepTitle}**${suffix}：${stepDetail}`)
      if (row.tip.trim()) {
        lines.push(`   - *实战提示*：${oneLine(row.tip)}`)
      }
    })
    lines.push('')
    if (includeStepsComponent.value) {
      lines.push(buildBenchStepsComponent(filledSteps.value), '')
    }
  }

  lines.push('## 6. 预期结果与质控标准', '')
  const qcLines = qcStandards.value.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  if (qcLines.length > 0) {
    for (const line of qcLines) {
      lines.push(/^([-*+]|\d+\.)\s/.test(line) ? line : `- ${line}`)
    }
  } else {
    lines.push('- （待补充：合格标准，如 OD260/280、电泳条带特征、Ct 值范围或阴阳性对照预期。）')
  }
  lines.push('')

  lines.push('## 7. 常见踩坑与 Troubleshooting', '')
  lines.push('| 现象 | 可能原因 | 排查与解决方案 |')
  lines.push('| :--- | :--- | :--- |')
  if (filledTroubleshootRows.value.length > 0) {
    for (const row of filledTroubleshootRows.value) {
      lines.push(`| ${mdCell(row.symptom)} | ${mdCell(row.cause)} | ${mdCell(row.solution)} |`)
    }
  } else {
    lines.push('| （待补充） | — | — |')
  }
  lines.push('')

  lines.push('## 8. 版本更新日志（Changelog）', '')
  lines.push(`- ${inlineCode(sopDate)} (${inlineCode(sopVersion)})：初始版本整理上线。`)
  lines.push('')

  return lines.join('\n')
})

const markdownLength = computed(() => markdown.value.length)

const ownerSegment = computed(() => encodeURIComponent(owner.value))
const repoSegment = computed(() => encodeURIComponent(repo.value))
const branchPath = computed(() =>
  branch.value.split('/').map(segment => encodeURIComponent(segment)).join('/')
)

const githubNewBaseUrl = computed(() =>
  `https://github.com/${ownerSegment.value}/${repoSegment.value}/new/${branchPath.value}/docs/${encodeURIComponent(moduleDir.value)}?filename=${encodeURIComponent(`${slugValue.value}.md`)}`
)
const githubNewUrl = computed(() =>
  `${githubNewBaseUrl.value}&value=${encodeURIComponent(markdown.value)}`
)
const githubNewUrlTooLong = computed(() => githubNewUrl.value.length > URL_SAFE_LIMIT)

const issueTitle = computed(() => `[SOP 投稿] ${title.value.trim() || '未命名 SOP'}`)
const issueMinimalUrl = computed(() =>
  `https://github.com/${ownerSegment.value}/${repoSegment.value}/issues/new?template=new-protocol.yml`
)
const issueBaseUrl = computed(() =>
  `${issueMinimalUrl.value}&title=${encodeURIComponent(issueTitle.value)}`
)
const issueUrl = computed(() =>
  `${issueBaseUrl.value}&body=${encodeURIComponent(markdown.value)}`
)
const issueUrlTooLong = computed(() => issueUrl.value.length > URL_SAFE_LIMIT)

function addReagentRow() {
  reagents.value.push(createReagentRow())
}
function removeReagentRow(index: number) {
  reagents.value.splice(index, 1)
}
function addMixRow() {
  mixRows.value.push(createMixRow())
}
function removeMixRow(index: number) {
  mixRows.value.splice(index, 1)
}
function addStepRow() {
  steps.value.push(createStepRow())
}
function removeStepRow(index: number) {
  steps.value.splice(index, 1)
}
function addTroubleshootRow() {
  troubleshootRows.value.push(createTroubleshootRow())
}
function removeTroubleshootRow(index: number) {
  troubleshootRows.value.splice(index, 1)
}

const copying = ref(false)
const feedback = ref('')
const feedbackError = ref(false)
let feedbackTimer: ReturnType<typeof setTimeout> | undefined
let disposed = false

function showFeedback(message: string, isError: boolean) {
  if (disposed) return
  feedback.value = message
  feedbackError.value = isError
  if (feedbackTimer !== undefined) clearTimeout(feedbackTimer)
  feedbackTimer = setTimeout(() => {
    feedback.value = ''
    feedbackTimer = undefined
  }, isError ? 5000 : 3000)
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

function openExternalUrl(url: string): boolean {
  if (typeof document === 'undefined') return false
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.target = '_blank'
  anchor.rel = 'noopener noreferrer'
  anchor.style.display = 'none'
  document.body.appendChild(anchor)
  try {
    anchor.click()
    return true
  } finally {
    anchor.remove()
  }
}

function ensureSubmissionAllowed(): boolean {
  if (!desensitized.value) {
    showFeedback('请先勾选「强制脱敏确认」，所有导出与提交按钮才会启用。', true)
    return false
  }
  if (hasNumericErrors.value) {
    showFeedback('请先修正表单中标红的数值（单管体积或定时秒数）。', true)
    return false
  }
  return true
}

function openGitHubNewFile() {
  if (!ensureSubmissionAllowed()) return
  if (!slugValid.value) {
    showFeedback(
      `请先填写合法的文件名 slug（小写字母、数字与连字符，最多 ${SLUG_MAX_LENGTH} 个字符）。`,
      true
    )
    return
  }
  const tooLong = githubNewUrlTooLong.value
  if (tooLong && githubNewBaseUrl.value.length > URL_SAFE_LIMIT) {
    showFeedback('即使不预填正文链接仍过长，请先复制 Markdown 后手动打开仓库新建页面。', true)
    return
  }
  const url = tooLong ? githubNewBaseUrl.value : githubNewUrl.value
  if (!openExternalUrl(url)) {
    showFeedback('无法打开链接，请尝试「复制 Markdown」。', true)
    return
  }
  showFeedback(
    tooLong
      ? '链接内容过长，已打开不含预填内容的 GitHub 新建页；请先复制 Markdown 后粘贴。'
      : '已在新标签页打开 GitHub 新建文件页面（若未打开，请检查浏览器弹窗拦截）。',
    false
  )
}

function openGitHubIssue() {
  if (!ensureSubmissionAllowed()) return
  const tooLong = issueUrlTooLong.value
  let url = issueUrl.value
  let message = '已在新标签页打开预填 GitHub Issue 表单（若未打开，请检查浏览器弹窗拦截）。'
  if (tooLong) {
    if (issueBaseUrl.value.length <= URL_SAFE_LIMIT) {
      url = issueBaseUrl.value
      message = '内容过长，已打开不含正文的 Issue 表单；请先复制 Markdown 后粘贴正文。'
    } else {
      url = issueMinimalUrl.value
      message = '标题与正文均过长，已打开空白 Issue 表单；请先复制 Markdown 后填写标题与正文。'
    }
  }
  if (!openExternalUrl(url)) {
    showFeedback('无法打开链接，请尝试「复制 Markdown」。', true)
    return
  }
  showFeedback(message, false)
}

function downloadMarkdown() {
  if (!ensureSubmissionAllowed()) return
  if (typeof document === 'undefined') return
  const safeName = slugValid.value && slugValue.value ? slugValue.value : 'new-sop'
  const filename = `${safeName}.md`
  const anchor = document.createElement('a')
  let url = ''
  try {
    const blob = new Blob([markdown.value], { type: 'text/markdown;charset=utf-8' })
    url = URL.createObjectURL(blob)
    anchor.href = url
    anchor.download = filename
    anchor.style.display = 'none'
    document.body.appendChild(anchor)
    anchor.click()
    showFeedback(`已开始下载 ${filename}。`, false)
  } catch {
    showFeedback('下载失败，请尝试使用「复制 Markdown」。', true)
  } finally {
    anchor.remove()
    if (url) URL.revokeObjectURL(url)
  }
}

async function copyMarkdown() {
  if (!ensureSubmissionAllowed()) return
  if (copying.value) return
  copying.value = true
  const text = markdown.value
  let copied = false
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      copied = true
    }
  } catch {
    copied = false
  }
  if (disposed) return
  if (!desensitized.value) {
    copying.value = false
    showFeedback('内容已修改，请重新勾选「强制脱敏确认」后再复制。', true)
    return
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
  showFeedback(
    copied ? '已复制 Markdown 到剪贴板。' : '复制失败，请检查浏览器的剪贴板权限。',
    !copied
  )
}

watch(markdown, () => {
  if (desensitized.value) desensitized.value = false
})

onMounted(() => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const today = `${year}-${month}-${day}`
  if (!lastVerified.value) lastVerified.value = today
})

onBeforeUnmount(() => {
  disposed = true
  if (feedbackTimer !== undefined) {
    clearTimeout(feedbackTimer)
    feedbackTimer = undefined
  }
})
</script>

<template>
  <section class="sop-generator" aria-label="零 Git 可视化 SOP 生成器">
    <header class="generator-header">
      <div>
        <h2 class="generator-title">零 Git 可视化 SOP 生成器</h2>
        <p class="generator-subtitle">
          可视化填写元信息、试剂、配液表与分步操作，实时生成符合
          <code>docs/templates/sop-template.md</code> 八段结构的 Markdown，并一键跳转 GitHub 提交或下载 <code>.md</code>。
        </p>
      </div>
    </header>

    <div class="generator-grid">
      <div class="form-panel">
        <section class="form-section">
          <h3>1. 元信息（Meta）</h3>
          <div class="field-grid">
            <label class="field span-2">
              <span class="field-label">实验名称</span>
              <input v-model="title" type="text" placeholder="例如：烟草叶片瞬时转化与亚细胞定位" />
            </label>

            <label class="field span-2" :class="{ 'has-error': Boolean(slugError) }">
              <span class="field-label">文件名 slug</span>
              <input
                v-model="slug"
                type="text"
                placeholder="例如：tobacco-leaf-transient-expression"
                autocomplete="off"
                spellcheck="false"
                :aria-invalid="Boolean(slugError)"
                aria-describedby="sop-slug-hint"
              />
              <span v-if="slugError" id="sop-slug-hint" class="field-error" role="alert">{{ slugError }}</span>
              <span v-else id="sop-slug-hint" class="field-hint">
                仅允许小写字母、数字与连字符，例如 <code>high-fidelity-pcr</code>。
              </span>
            </label>

            <label class="field span-2">
              <span class="field-label">所属模块</span>
              <select v-model="moduleDir">
                <option v-for="option in moduleOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </option>
              </select>
            </label>

            <label class="field">
              <span class="field-label">版本</span>
              <input v-model="version" type="text" placeholder="v1.0.0" />
            </label>

            <label class="field">
              <span class="field-label">适用物种 / 体系</span>
              <input v-model="species" type="text" placeholder="例如：药用菊花 / 本氏烟草 / 拟南芥" />
            </label>

            <label class="field">
              <span class="field-label">难度 / 耗时</span>
              <input v-model="difficulty" type="text" placeholder="例如：中等 / 3–4 天（含培养）" />
            </label>

            <label class="field">
              <span class="field-label">维护者（GitHub ID 或缩写）</span>
              <input v-model="maintainer" type="text" placeholder="@github-id 或姓名缩写" />
            </label>

            <label class="field">
              <span class="field-label">最后验证日期</span>
              <input v-model="lastVerified" type="date" />
            </label>
          </div>
        </section>

        <section class="form-section">
          <h3>2. 实验原理与安全停顿点</h3>
          <div class="field-stack">
            <label class="field">
              <span class="field-label">实验原理与适用场景</span>
              <textarea
                v-model="principle"
                rows="4"
                placeholder="简要说明该方法解决什么问题、核心原理及常见替代方案。"
              ></textarea>
            </label>

            <label class="field">
              <span class="field-label">时间预估与安全停顿点（支持多行 Day 1 / Day 2）</span>
              <textarea
                v-model="safeStops"
                rows="4"
                placeholder="Day 1：……（停顿点：……）&#10;Day 2：……"
              ></textarea>
            </label>
          </div>
        </section>

        <section class="form-section">
          <div class="section-head">
            <div>
              <h3>3. 试剂、耗材与关键仪器</h3>
              <p class="section-hint">已验证方案可按实验条件替换为同类试剂；生成结果会始终包含替换提示。</p>
            </div>
            <button type="button" class="btn btn--small" @click="addReagentRow">+ 添加行</button>
          </div>

          <div class="rows">
            <div v-for="(row, index) in reagents" :key="row.id" class="row-card reagent-row">
              <label class="field">
                <span class="field-label">类别</span>
                <input v-model="row.category" type="text" placeholder="试剂 / 仪器 / 耗材" />
              </label>
              <label class="field">
                <span class="field-label">名称</span>
                <input v-model="row.name" type="text" placeholder="例如：2× Taq Master Mix" />
              </label>
              <label class="field">
                <span class="field-label">规格 / 浓度 / 型号</span>
                <input v-model="row.spec" type="text" placeholder="例如：2× / 1 mL" />
              </label>
              <label class="field">
                <span class="field-label">备注</span>
                <input v-model="row.note" type="text" placeholder="例如：可替换同类试剂" />
              </label>
              <button
                type="button"
                class="btn btn--small btn--danger btn--remove"
                :aria-label="`删除第 ${index + 1} 行试剂或仪器`"
                @click="removeReagentRow(index)"
              >删除</button>
            </div>
          </div>
          <p v-if="reagents.length === 0" class="empty-hint">暂无行，点击「+ 添加行」开始填写。</p>
        </section>

        <section class="form-section">
          <div class="section-head">
            <div>
              <h3>4. 反应体系配制（Master Mix，可选）</h3>
              <p class="section-hint">勾选「逐管单独加入」的组分不会计入预混液总量。</p>
            </div>
            <button type="button" class="btn btn--small" @click="addMixRow">+ 添加组分</button>
          </div>

          <div class="toggle-group">
            <label class="checkbox-field">
              <input v-model="includeMix" type="checkbox" />
              <span>输出第 4 节反应体系配制表格</span>
            </label>
            <label class="checkbox-field">
              <input v-model="includeMixComponent" type="checkbox" :disabled="!includeMix" />
              <span>同时嵌入 <code>&lt;MasterMixCalc /&gt;</code> 组件代码块</span>
            </label>
          </div>

          <div class="rows">
            <div v-for="(row, index) in mixRows" :key="row.id" class="row-card mix-row">
              <label class="field">
                <span class="field-label">组分名称</span>
                <input v-model="row.name" type="text" placeholder="例如：2× PCR Master Mix" />
              </label>
              <label class="field">
                <span class="field-label">单管体积</span>
                <input
                  v-model.number="row.perReaction"
                  type="number"
                  min="0"
                  step="any"
                  placeholder="10"
                  :aria-invalid="volumeRowError(row)"
                />
                <span v-if="volumeRowError(row)" class="field-error" role="alert">
                  请填写非负有限数值
                </span>
              </label>
              <label class="field">
                <span class="field-label">单位</span>
                <input v-model="row.unit" type="text" placeholder="µL" />
              </label>
              <label class="field">
                <span class="field-label">备注</span>
                <input v-model="row.note" type="text" placeholder="2× Premix / Add last" />
              </label>
              <label class="checkbox-field per-tube-check">
                <input v-model="row.perTubeOnly" type="checkbox" />
                <span>逐管单独加入</span>
              </label>
              <button
                type="button"
                class="btn btn--small btn--danger btn--remove"
                :aria-label="`删除第 ${index + 1} 行反应体系组分`"
                @click="removeMixRow(index)"
              >删除</button>
            </div>
          </div>
          <p v-if="mixRows.length === 0" class="empty-hint">暂无组分，点击「+ 添加组分」开始填写。</p>
        </section>

        <section class="form-section">
          <div class="section-head">
            <div>
              <h3>5. 分步操作流程（Bench Steps）</h3>
              <p class="section-hint">可填写阶段分组、倒计时秒数、实战提示与安全停顿点。</p>
            </div>
            <button type="button" class="btn btn--small" @click="addStepRow">+ 添加步骤</button>
          </div>

          <div class="toggle-group">
            <label class="checkbox-field">
              <input v-model="includeStepsComponent" type="checkbox" />
              <span>同时嵌入 <code>&lt;BenchSteps /&gt;</code> 组件代码块</span>
            </label>
          </div>

          <div class="rows">
            <div v-for="(row, index) in steps" :key="row.id" class="row-card step-row">
              <label class="field">
                <span class="field-label">阶段（可选）</span>
                <input v-model="row.stage" type="text" placeholder="例如：A. 样品准备" />
              </label>
              <label class="field">
                <span class="field-label">步骤标题</span>
                <input v-model="row.title" type="text" placeholder="例如：冰上配制预混液" />
              </label>
              <label class="field span-2">
                <span class="field-label">操作详情</span>
                <textarea
                  v-model="row.detail"
                  rows="2"
                  placeholder="温度、时间、转速、体积等关键参数"
                ></textarea>
              </label>
              <label class="field">
                <span class="field-label">定时秒数（可选）</span>
                <input
                  v-model.number="row.timerSeconds"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="900"
                  :aria-invalid="stepTimerError(row)"
                />
                <span v-if="stepTimerError(row)" class="field-error" role="alert">
                  请输入 0–{{ TIMER_MAX_SECONDS }} 的整数秒
                </span>
              </label>
              <label class="field">
                <span class="field-label">定时标签（可选）</span>
                <input v-model="row.timerLabel" type="text" placeholder="例如：冰上孵育" />
              </label>
              <label class="field span-2">
                <span class="field-label">实战提示（可选）</span>
                <input v-model="row.tip" type="text" placeholder="例如：酶 Mix 粘稠，吸取前先短暂离心" />
              </label>
              <div class="step-row-footer span-2">
                <label class="checkbox-field">
                  <input v-model="row.safeStop" type="checkbox" />
                  <span>标记为安全停顿点</span>
                </label>
                <button
                  type="button"
                  class="btn btn--small btn--danger btn--remove"
                  :aria-label="`删除第 ${index + 1} 步`"
                  @click="removeStepRow(index)"
                >删除步骤</button>
              </div>
            </div>
          </div>
          <p v-if="steps.length === 0" class="empty-hint">暂无步骤，点击「+ 添加步骤」开始填写。</p>
        </section>

        <section class="form-section">
          <h3>6. 预期结果、质控标准与常见踩坑</h3>
          <div class="field-stack">
            <label class="field">
              <span class="field-label">预期结果与质控标准</span>
              <textarea
                v-model="qcStandards"
                rows="4"
                placeholder="合格标准，如 OD260/280、电泳条带特征、Ct 值范围、阴阳性对照预期表现。"
              ></textarea>
            </label>
          </div>

          <div class="subsection-head">
            <h4 class="subsection-title">常见踩坑与 Troubleshooting</h4>
            <button type="button" class="btn btn--small" @click="addTroubleshootRow">+ 添加踩坑行</button>
          </div>

          <div class="rows">
            <div
              v-for="(row, index) in troubleshootRows"
              :key="row.id"
              class="row-card troubleshoot-row"
            >
              <label class="field">
                <span class="field-label">现象</span>
                <input v-model="row.symptom" type="text" placeholder="例如：NRT 对照出现扩增峰" />
              </label>
              <label class="field">
                <span class="field-label">可能原因</span>
                <input v-model="row.cause" type="text" placeholder="例如：gDNA 残留" />
              </label>
              <label class="field">
                <span class="field-label">排查与解决方案</span>
                <input v-model="row.solution" type="text" placeholder="例如：增加 DNase 消化时间" />
              </label>
              <button
                type="button"
                class="btn btn--small btn--danger btn--remove"
                :aria-label="`删除第 ${index + 1} 行踩坑记录`"
                @click="removeTroubleshootRow(index)"
              >删除</button>
            </div>
          </div>
          <p v-if="troubleshootRows.length === 0" class="empty-hint">
            暂无踩坑记录，点击「+ 添加踩坑行」开始填写。
          </p>
        </section>

        <section class="form-section desensitization-section">
          <h3>7. 强制脱敏确认</h3>
          <label class="checkbox-field desensitize-check">
            <input v-model="desensitized" type="checkbox" />
            <span>
              我确认上述内容<strong>不含</strong>未发表基因名称、具体引物序列、原始实验数据、实验室账号密码或任何个人隐私信息，并已按脱敏规范填写。
            </span>
          </label>
          <p v-if="!desensitized" class="desensitize-guidance" role="status">
            请勾选上方确认项；未勾选前，所有导出与提交按钮将保持禁用。修改任意内容后需要重新确认。
          </p>
          <p v-else class="desensitize-ok" role="status">
            已确认脱敏，可进行复制、下载与跳转提交。
          </p>
        </section>
      </div>

      <aside class="preview-panel" aria-label="Markdown 实时预览与导出">
        <div class="preview-head">
          <div>
            <h3 class="preview-title">标准 Markdown 预览</h3>
            <p class="preview-meta">共 {{ markdownLength }} 字符 · 8 段标准结构</p>
          </div>
        </div>

        <pre
          class="markdown-preview"
          tabindex="0"
          aria-label="生成的 Markdown 预览"
        ><code>{{ markdown }}</code></pre>

        <div class="warnings">
          <p v-if="githubNewUrlTooLong" class="warning-banner" role="status">
            当前 Markdown 较长（{{ markdownLength }} 字符），GitHub 网页新建文件链接将超过浏览器 URL 安全长度（约
            {{ URL_SAFE_LIMIT }} 字符）。请先点击「复制 Markdown」，再点击「跳转到 GitHub 网页新建文件 / PR」
            打开不含预填内容的 GitHub 新建页并粘贴。
          </p>
          <p v-if="issueUrlTooLong" class="warning-banner" role="status">
            当前 Markdown 较长，预填 Issue 链接将超过浏览器 URL 安全长度（约 {{ URL_SAFE_LIMIT }}
            字符）。请先点击「复制 Markdown」，再点击「预填 GitHub Issue」打开不含正文的 Issue 表单并粘贴正文。
          </p>
        </div>

        <div class="actions-panel">
          <div class="actions-grid">
            <button
              type="button"
              class="btn btn--primary"
              :disabled="exportDisabled"
              @click="openGitHubNewFile"
            >跳转到 GitHub 网页新建文件 / PR</button>
            <button
              type="button"
              class="btn"
              :disabled="exportDisabled"
              @click="openGitHubIssue"
            >预填 GitHub Issue</button>
            <button
              type="button"
              class="btn"
              :disabled="exportDisabled"
              @click="downloadMarkdown"
            >下载 .md 文件</button>
            <button
              type="button"
              class="btn"
              :disabled="exportDisabled || copying"
              @click="copyMarkdown"
            >{{ copying ? '复制中…' : '复制 Markdown' }}</button>
          </div>

          <p v-if="!desensitized" class="action-guidance" role="status">
            请先在表单底部勾选「强制脱敏确认」，所有导出与提交按钮才会启用。
          </p>
          <p v-else-if="hasNumericErrors" class="action-guidance" role="alert">
            请先修正表单中标红的数值（单管体积需为非负有限数值，定时秒数需为
            0–{{ TIMER_MAX_SECONDS }} 的整数秒）。
          </p>
          <p
            v-if="feedback"
            class="feedback-message"
            :class="{ 'is-error': feedbackError }"
            :role="feedbackError ? 'alert' : 'status'"
          >{{ feedback }}</p>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.sop-generator {
  margin: 1.5rem 0;
  padding: clamp(0.9rem, 2.4vw, 1.4rem);
  border: 1px solid var(--vp-c-border);
  border-top: 3px solid var(--vp-c-brand-1);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  overflow-wrap: anywhere;
  container-type: inline-size;
}

.generator-header {
  margin-bottom: 1rem;
}

.generator-title {
  margin: 0;
  font-size: clamp(1.2rem, 2.4vw, 1.5rem);
  line-height: 1.35;
  color: var(--vp-c-text-1);
}

.generator-subtitle {
  margin: 0.35rem 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.92rem;
  line-height: 1.65;
}

.generator-grid {
  display: grid;
  gap: 1rem;
}

@container (min-width: 620px) {
  .generator-grid {
    grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
    align-items: start;
  }

  .preview-panel {
    position: sticky;
    top: calc(var(--vp-nav-height, 64px) + 1rem);
  }
}

.form-panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}

.form-section {
  padding: 0.9rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 12px;
  background: var(--vp-c-bg);
}

.form-section h3 {
  margin: 0 0 0.75rem;
  font-size: 1.05rem;
  line-height: 1.4;
  color: var(--vp-c-text-1);
}

.section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.6rem;
  margin-bottom: 0.75rem;
}

.section-head h3 {
  margin-bottom: 0;
}

.section-hint {
  margin: 0.2rem 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  line-height: 1.6;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.field-stack {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
}

.field-label {
  color: var(--vp-c-text-1);
  font-size: 0.88rem;
  font-weight: 600;
  line-height: 1.45;
}

.span-2 {
  grid-column: 1 / -1;
}

.form-panel input[type='text'],
.form-panel input[type='number'],
.form-panel input[type='date'],
.form-panel select,
.form-panel textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 2.5rem;
  padding: 0.45rem 0.6rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
  font-size: 0.9rem;
  line-height: 1.5;
}

.form-panel select {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.form-panel textarea {
  min-height: 5.5rem;
  resize: vertical;
}

.form-panel input::placeholder,
.form-panel textarea::placeholder {
  color: var(--vp-c-text-2);
  opacity: 0.8;
}

.form-panel input:focus-visible,
.form-panel select:focus-visible,
.form-panel textarea:focus-visible,
.sop-generator button:focus-visible,
.markdown-preview:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.form-panel input[aria-invalid='true'] {
  border-color: var(--vp-c-danger-1, #d14343);
}

.field-hint {
  color: var(--vp-c-text-2);
  font-size: 0.8rem;
  line-height: 1.5;
}

.field-error {
  color: var(--vp-c-danger-1, #d14343);
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1.5;
}

.checkbox-field {
  display: inline-flex;
  align-items: flex-start;
  gap: 0.5rem;
  color: var(--vp-c-text-1);
  font-size: 0.88rem;
  line-height: 1.55;
  cursor: pointer;
}

.checkbox-field input[type='checkbox'] {
  flex: 0 0 auto;
  width: 1.05rem;
  height: 1.05rem;
  margin-top: 0.18rem;
  accent-color: var(--vp-c-brand-1);
  cursor: pointer;
}

.checkbox-field input:disabled {
  cursor: not-allowed;
}

.toggle-group {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin-bottom: 0.75rem;
  padding: 0.6rem 0.7rem;
  border: 1px dashed var(--vp-c-border);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

.rows {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.row-card {
  display: grid;
  gap: 0.6rem;
  padding: 0.7rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.reagent-row,
.mix-row,
.troubleshoot-row {
  grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
  align-items: end;
}

.row-card .btn--remove {
  align-self: end;
  justify-self: start;
}

.step-row {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
}

.per-tube-check {
  min-height: 2.5rem;
  align-items: center;
  padding-bottom: 0.15rem;
}

.per-tube-check input {
  margin-top: 0;
}

.step-row-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
}

.subsection-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin: 1rem 0 0.65rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--vp-c-border);
}

.subsection-title {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.45;
  color: var(--vp-c-text-1);
}

.btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.5rem;
  padding: 0.45rem 0.8rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  line-height: 1.35;
  cursor: pointer;
  touch-action: manipulation;
  transition: border-color 0.18s ease, background-color 0.18s ease, color 0.18s ease;
}

.btn:hover:not(:disabled) {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.btn--small {
  min-height: 2.1rem;
  padding: 0.3rem 0.65rem;
  font-size: 0.82rem;
}

.btn--primary {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
}

.btn--primary:hover:not(:disabled) {
  color: var(--vp-c-bg);
  opacity: 0.88;
}

.btn--danger {
  border-color: var(--vp-c-border);
  color: var(--vp-c-text-2);
}

.btn--danger:hover:not(:disabled) {
  border-color: var(--vp-c-danger-1, #d14343);
  color: var(--vp-c-danger-1, #d14343);
}

.desensitization-section {
  border-color: var(--vp-c-brand-1);
}

.desensitize-check {
  display: flex;
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  font-size: 0.9rem;
}

.desensitize-guidance {
  margin: 0.65rem 0 0;
  padding: 0.5rem 0.7rem;
  border-left: 3px solid var(--vp-c-brand-1);
  border-radius: 0 8px 8px 0;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  line-height: 1.6;
}

.desensitize-ok {
  margin: 0.65rem 0 0;
  color: var(--vp-c-brand-1);
  font-size: 0.85rem;
  font-weight: 600;
}

.preview-panel {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  min-width: 0;
  min-height: 0;
  padding: 0.9rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 12px;
  background: var(--vp-c-bg);
}

.preview-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}

.preview-title {
  margin: 0;
  font-size: 1.05rem;
  line-height: 1.4;
  color: var(--vp-c-text-1);
}

.preview-meta {
  margin: 0.2rem 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.82rem;
}

.markdown-preview {
  margin: 0;
  max-height: min(60vh, 34rem);
  overflow: auto;
  padding: 0.9rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
  font-size: 0.8rem;
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  tab-size: 2;
}

.markdown-preview code {
  font-family: inherit;
}

.warnings {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.warning-banner {
  margin: 0;
  padding: 0.6rem 0.75rem;
  border-left: 3px solid var(--vp-c-brand-1);
  border-radius: 0 8px 8px 0;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.84rem;
  line-height: 1.6;
}

.actions-panel {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--vp-c-border);
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 0.6rem;
}

.action-guidance {
  margin: 0;
  padding: 0.55rem 0.7rem;
  border-left: 3px solid var(--vp-c-brand-1);
  border-radius: 0 8px 8px 0;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 0.84rem;
  line-height: 1.6;
}

.feedback-message {
  margin: 0;
  padding: 0.5rem 0.65rem;
  border-left: 3px solid var(--vp-c-brand-1);
  border-radius: 0 8px 8px 0;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.84rem;
  line-height: 1.6;
}

.feedback-message.is-error {
  border-left-color: var(--vp-c-danger-1, #d14343);
}

.empty-hint {
  margin: 0.5rem 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.84rem;
}

@media (max-width: 900px) {
  .step-row {
    grid-template-columns: 1fr;
  }

  .step-row .span-2 {
    grid-column: 1 / -1;
  }
}

@media (max-width: 640px) {
  .sop-generator {
    padding: 0.85rem;
    border-radius: 12px;
  }

  .field-grid {
    grid-template-columns: 1fr;
  }

  .reagent-row,
  .mix-row,
  .step-row,
  .troubleshoot-row {
    grid-template-columns: 1fr;
  }

  .section-head,
  .subsection-head {
    align-items: stretch;
  }

  .section-head .btn,
  .subsection-head .btn {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .btn {
    transition: none;
  }
}
</style>
