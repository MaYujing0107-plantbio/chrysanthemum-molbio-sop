# Interactive Vue Components Specification

> Technical contract for Phase 1 interactive components in `chrysanthemum-molbio-sop`.  
> Designed so components can be implemented independently (e.g., via parallel subagents or separate git worktree branches) with zero merge conflicts.

## Global Conventions

- **Framework:** Vue 3 `<script setup lang="ts">` inside VitePress (`docs/.vitepress/theme/components/`).
- **SSR safety:** Wrap all browser-only APIs (`window`, `localStorage`, `navigator.clipboard`, `AudioContext`, `Blob`, `URL.createObjectURL`) inside client lifecycle hooks (`onMounted`) or event handlers. Never access them at top-level setup execution.
- **Styling:** Use VitePress CSS variables (`--vp-c-brand-1`, `--vp-c-bg`, `--vp-c-bg-soft`, `--vp-c-border`, `--vp-c-text-1`, `--vp-c-text-2`) and `<style scoped>` so components seamlessly support light/dark mode and mobile viewports.
- **No extra runtime dependencies** required beyond Vue 3 (bundled with VitePress).
- **Repository constants** (for `SopGenerator.vue` GitHub links):
  - `GITHUB_OWNER = 'MaYujing0107-plantbio'`
  - `GITHUB_REPO = 'chrysanthemum-molbio-sop'`
  - `GITHUB_BRANCH = 'main'`

---

## 1. `MasterMixCalc.vue`

- **Path:** `docs/.vitepress/theme/components/MasterMixCalc.vue`
- **Registration name:** `<MasterMixCalc />`
- **Purpose:** Dynamic reaction master-mix calculator embedded above SOP recipe tables.

### TypeScript Props Interface

```ts
export interface MasterMixReagent {
  name: string
  /** Volume per single reaction */
  perReaction: number
  /** Display unit, default 'µL' */
  unit?: string
  /** Optional concentration or note, e.g., '2× Premix', 'Add last' */
  note?: string
  /** If true, shown as template/per-tube item (not pooled into master mix) */
  perTubeOnly?: boolean
}

export interface MasterMixCalcProps {
  /** Card heading, e.g., 'qPCR 20 µL 标准体系' */
  title?: string
  /** List of reagents for 1× reaction */
  reagents: MasterMixReagent[]
  /** Initial number of samples N (default: 8) */
  defaultSamples?: number
  /** Initial overage percentage (default: 10, meaning +10%) */
  defaultOverage?: number
  /** Extra reactions added before/instead of percentage (default: 0) */
  defaultExtraReactions?: number
  /** Decimal precision for displayed volumes (default: 2) */
  decimals?: number
  /** Optional bench note shown under the table */
  hint?: string
}
```

### Functional & UX Requirements

1. Interactive numeric controls for `样本数 N` (min 1), `损耗余量 %` (default 10, quick buttons `+0%`, `+10%`, `+15%`), and optional `额外备管数` (`+0`, `+1`, `+2`).
2. Effective multiplier formula: `effectiveN = (samples + extraReactions) * (1 + overage / 100)`.
3. Table columns: 组分名称 | 单管体积 (`1×`) | 总配液量 (`N` + 余量) | 备注.
   - Clearly tag `perTubeOnly` items as **“逐管单独加入（不入预混液）”** and exclude them from master-mix total volume.
4. Show summary rows for:
   - Single-reaction total volume (`1×`).
   - Pooled master-mix total volume (excluding `perTubeOnly`).
5. **一键复制配液清单** button: copies clean plain-text checklist (timestamp, `N`, overage, each reagent volume, and total) via `navigator.clipboard.writeText` with fallback and brief success feedback.
6. **重置** button to restore default props.
7. Multiple independent `<MasterMixCalc />` instances may be embedded on the same SOP Markdown page without sharing mutable state.

---

## 2. `BenchSteps.vue`

- **Path:** `docs/.vitepress/theme/components/BenchSteps.vue`
- **Registration name:** `<BenchSteps />`
- **Purpose:** Gloved-friendly bench-side execution checklist with embedded incubation/centrifuge timers, `localStorage` recovery, and timestamped experiment log export.

### TypeScript Props Interface

```ts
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
```

### Functional & UX Requirements

1. **Bench mode toggle (`实验台大字防误触模式`)**: enlarges font size, checkbox tap target (`>= 44px`), and vertical spacing for comfortable viewing at the bench with gloves.
2. **Progress bar & completion counter** (`已完成 X / Y 步`).
   - Whenever a step specifies `stage` and it differs from the previous step's `stage`, render a clean stage divider subheader while maintaining continuous global step numbering and progress count.
3. **Per-step countdown timer** (rendered when `timerSeconds > 0`):
   - Controls: Start / Pause / Reset.
   - Formatted `MM:SS` (or `HH:MM:SS` if `>= 3600s`).
   - On completion: visual highlight + gentle beep synthesized via Web Audio API (`AudioContext`, gracefully skipped if blocked/unavailable) + optional `muted` toggle.
   - Properly clean up `setInterval` inside `onBeforeUnmount`.
4. **Persistence (`localStorage`)**:
   - Key format: `chrysanthemum-sop:bench:${protocolId}`.
   - Store checked step IDs, per-step completion timestamps, and optional operator note.
   - Provide **清空本次进度** button with inline confirmation (avoid native `confirm()` blocking UX).
5. **一键导出实验记录**:
   - Exports Markdown/plain-text report including protocol title/ID, start/export timestamps, checked steps with completion time, unchecked items, and optional notes.
   - Support both **复制记录文本** and **下载 `.txt` / `.md`**.

---

## 3. `SopGenerator.vue`

- **Path:** `docs/.vitepress/theme/components/SopGenerator.vue`
- **Registration name:** `<SopGenerator />`
- **Purpose:** Zero-Git visual SOP builder mounted on `docs/contribute.md`.

### TypeScript Props Interface

```ts
export interface SopGeneratorProps {
  githubOwner?: string   // default: 'MaYujing0107-plantbio'
  githubRepo?: string    // default: 'chrysanthemum-molbio-sop'
  githubBranch?: string  // default: 'main'
}
```

### Form Fields

1. **Meta:** 实验名称、文件名 slug（仅小写字母/数字/连字符，自动校验）、所属模块（`01-rna-qpcr` .. `05-bioinfo-stats`）、版本（默认 `v1.0.0`）、适用物种/体系、难度/耗时、维护者（GitHub ID 或缩写）、最后验证日期（默认今天）。
2. **Principle & Safe Stopping Points:** 实验原理与适用场景、Day 1 / Day 2 时间节点与停顿点。
3. **Reagents & Equipment:** 动态增删表格行（类别 / 名称 / 规格型号 / 备注），提示“已验证方案，可替换同类试剂”。
4. **Master Mix (Optional):** 动态增删反应体系行，可选自动输出标准 `<MasterMixCalc />` 代码块。
5. **Bench Steps:** 动态增删步骤（阶段分组 `stage` 可选 / 标题 / 操作 / 定时秒数 / 提示 / 是否停顿点），可选自动输出标准 `<BenchSteps />` 代码块。
6. **QC & Troubleshooting:** 预期结果与质控标准、动态增删踩坑行（现象 / 可能原因 / 排查与解决方案）。
7. **Mandatory Desensitization Checkbox:** 确认不含未发表基因名、具体引物序列、原始数据或个人隐私；未勾选时禁用导出/跳转提交按钮。

### Output & 3 Static Submission Exits

- Live side-by-side (or tabbed on mobile) **Standard Markdown Preview** matching `docs/templates/sop-template.md`.
- Three pure-static submission buttons:
  1. **跳转到 GitHub 网页新建文件 / PR**: opens `https://github.com/${owner}/${repo}/new/${branch}/docs/${module}?filename=${slug}.md&value=${encodeURIComponent(markdown)}` (truncate URL-safe fallback notice if markdown exceeds browser URL limits, prompting user to copy first).
  2. **预填 GitHub Issue**: opens `https://github.com/${owner}/${repo}/issues/new?template=new-protocol.yml&title=...&body=...`.
  3. **下载 `.md` 文件**: triggers client-side `Blob` download named `${slug || 'new-sop'}.md` plus **复制 Markdown** button.

---

## Registration After Implementation

In `docs/.vitepress/theme/index.ts`, uncomment the imports and `app.component(...)` calls inside `enhanceApp`:

```ts
app.component('MasterMixCalc', MasterMixCalc)
app.component('BenchSteps', BenchSteps)
app.component('SopGenerator', SopGenerator)
```

## Verification Checklist

1. `npm run docs:build` passes with zero SSR, TypeScript, or dead-link errors.
2. Verify all three components render properly in both light and dark modes on desktop and mobile widths.
3. Verify `MasterMixCalc` recalculates correctly when changing `N` and overage `%`, excludes `perTubeOnly` items from pooled volume, and copies clean text.
4. Verify `BenchSteps` persists state across page reloads, handles timers cleanly, and exports timestamped logs.
5. Verify `SopGenerator` enforces desensitization confirmation, outputs template-compliant Markdown, and generates valid URLs pointing to `MaYujing0107-plantbio/chrysanthemum-molbio-sop`.

## Phase 2 Roadmap Note

- A dedicated molar-ratio ligation / seamless cloning calculator (`<LigationCalc />`) is planned for Phase 2 and is intentionally out of scope for Phase 1.
