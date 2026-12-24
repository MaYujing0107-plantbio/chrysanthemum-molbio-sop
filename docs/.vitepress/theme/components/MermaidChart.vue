<script setup lang="ts">
import { onMounted, ref, watch, computed } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{
  /** URI-encoded Mermaid diagram definition */
  code: string
}>()

const { isDark } = useData()
const svgContent = ref('')
const renderError = ref('')
const isMounted = ref(false)

const decodedCode = computed(() => {
  try {
    return decodeURIComponent(props.code)
  } catch {
    return props.code
  }
})

let renderSequence = 0

async function renderDiagram() {
  if (!isMounted.value) return
  renderError.value = ''
  const currentSeq = ++renderSequence

  try {
    const { default: mermaid } = await import('mermaid')
    mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      securityLevel: 'loose',
      fontFamily: 'var(--vp-font-family-base)',
      themeVariables: isDark.value
        ? {
            primaryColor: '#1a3328',
            primaryTextColor: '#e3f2ea',
            primaryBorderColor: '#56b98b',
            lineColor: '#8ba89a',
            secondaryColor: '#332b16',
            tertiaryColor: '#1e2421',
            clusterBkg: '#161b18',
            clusterBorder: '#2e3d35',
            fontSize: '13px'
          }
        : {
            primaryColor: '#edf7f2',
            primaryTextColor: '#173b2c',
            primaryBorderColor: '#2e7d5b',
            lineColor: '#5b7065',
            secondaryColor: '#fdf7e7',
            tertiaryColor: '#f5f7f6',
            clusterBkg: '#f8faf9',
            clusterBorder: '#cbd8d1',
            fontSize: '13px'
          },
      flowchart: {
        htmlLabels: true,
        curve: 'basis',
        padding: 16,
        nodeSpacing: 32,
        rankSpacing: 46,
        wrappingWidth: 320
      }
    })
    const id = `mermaid-svg-${Math.random().toString(36).slice(2, 10)}-${currentSeq}`
    const { svg } = await mermaid.render(id, decodedCode.value)
    if (currentSeq === renderSequence) {
      svgContent.value = svg
    }
  } catch (err) {
    if (currentSeq === renderSequence) {
      renderError.value = err instanceof Error ? err.message : 'Diagram render failed'
      svgContent.value = ''
    }
  }
}

onMounted(() => {
  isMounted.value = true
  renderDiagram()
})

watch([isDark, () => props.code], () => {
  renderDiagram()
})
</script>

<template>
  <div class="mermaid-chart" role="img" aria-label="Mermaid diagram">
    <div v-if="svgContent" class="mermaid-chart__svg" v-html="svgContent" />
    <div v-else-if="renderError" class="mermaid-chart__fallback">
      <p class="mermaid-chart__error">流程图渲染失败：{{ renderError }}</p>
      <pre><code>{{ decodedCode }}</code></pre>
    </div>
    <div v-else class="mermaid-chart__loading">正在加载流程图…</div>
  </div>
</template>

<style scoped>
.mermaid-chart {
  margin: 1.25rem 0;
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background-color: var(--vp-c-bg-soft);
  overflow-x: auto;
}

.mermaid-chart__svg {
  display: flex;
  justify-content: center;
  min-width: fit-content;
}

.mermaid-chart__svg :deep(svg) {
  max-width: 100%;
  height: auto;
}

.mermaid-chart__loading {
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  text-align: center;
  padding: 0.75rem 0;
}

.mermaid-chart__error {
  margin: 0 0 0.5rem;
  color: var(--vp-c-danger-1);
  font-size: 0.85rem;
}

.mermaid-chart__fallback pre {
  margin: 0;
  padding: 0.75rem;
  border-radius: 6px;
  background: var(--vp-c-bg);
  overflow-x: auto;
  font-size: 0.85rem;
}
</style>
