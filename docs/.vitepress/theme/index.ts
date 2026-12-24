import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import MermaidChart from './components/MermaidChart.vue'
import MasterMixCalc from './components/MasterMixCalc.vue'
import BenchSteps from './components/BenchSteps.vue'
import SopGenerator from './components/SopGenerator.vue'
import './custom.css'

const theme: Theme = {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('MermaidChart', MermaidChart)
    app.component('MasterMixCalc', MasterMixCalc)
    app.component('BenchSteps', BenchSteps)
    app.component('SopGenerator', SopGenerator)
  }
}

export default theme
