import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import MermaidChart from './components/MermaidChart.vue'
// Phase 1 interactive components (see COMPONENTS_SPEC.md):
// import MasterMixCalc from './components/MasterMixCalc.vue'
// import BenchSteps from './components/BenchSteps.vue'
// import SopGenerator from './components/SopGenerator.vue'
import './custom.css'

const theme: Theme = {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('MermaidChart', MermaidChart)
    // Uncomment after implementing the components specified in COMPONENTS_SPEC.md:
    // app.component('MasterMixCalc', MasterMixCalc)
    // app.component('BenchSteps', BenchSteps)
    // app.component('SopGenerator', SopGenerator)
  }
}

export default theme
