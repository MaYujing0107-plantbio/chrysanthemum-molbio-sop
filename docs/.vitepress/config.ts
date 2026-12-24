import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'ChrysoLab',
  description: 'ChrysoLab — 药用菊花分子生物学实验手记（Plant Molecular Biology Workbench）· Plan · Execute · Contribute',
  base: '/chrysanthemum-molbio-sop/',
  lastUpdated: true,
  cleanUrls: false,

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/chrysanthemum-molbio-sop/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#38654B' }],
    ['meta', { property: 'og:site_name', content: 'ChrysoLab' }],
    ['meta', { property: 'og:title', content: 'ChrysoLab — 药用菊花分子生物学实验手记' }],
    ['meta', { property: 'og:description', content: 'Plant Molecular Biology Workbench · Plan · Execute · Contribute' }],
    ['meta', { property: 'og:type', content: 'website' }]
  ],

  markdown: {
    config(md) {
      const defaultFence =
        md.renderer.rules.fence?.bind(md.renderer.rules) ??
        ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))

      md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        if (token.info.trim() === 'mermaid') {
          const encoded = encodeURIComponent(token.content.trim())
          return `<MermaidChart code="${encoded}" />\n`
        }
        return defaultFence(tokens, idx, options, env, self)
      }
    }
  },

  themeConfig: {
    siteTitle: 'ChrysoLab',
    logo: {
      light: '/logo-light.svg',
      dark: '/logo-dark.svg',
      alt: 'ChrysoLab'
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索手册',
            buttonAriaLabel: '搜索手册'
          },
          modal: {
            noResultsText: '未找到相关内容',
            resetButtonTitle: '清除查询',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },

    nav: [
      { text: '首页', link: '/' },
      { text: '实验模块', link: '/01-rna-qpcr/' },
      { text: '在线投稿', link: '/contribute' },
      { text: 'SOP 模板', link: '/templates/sop-template' },
      { text: 'About (EN)', link: '/about' }
    ],

    sidebar: [
      {
        text: '快速开始',
        items: [
          { text: '项目简介 (About EN)', link: '/about' },
          { text: '在线投稿 (/contribute)', link: '/contribute' },
          { text: 'SOP 写作模板', link: '/templates/sop-template' }
        ]
      },
      {
        text: '01 核酸提取与表达分析',
        collapsed: false,
        items: [
          { text: '模块概览与清单', link: '/01-rna-qpcr/' },
          { text: '01-1 复杂组织总 RNA 提取与质检', link: '/01-rna-qpcr/complex-tissue-rna-extraction' },
          { text: '01-2 All-in-One 反转录', link: '/01-rna-qpcr/all-in-one-reverse-transcription' },
          { text: '01-3 qPCR 体系与数据分析', link: '/01-rna-qpcr/qpcr-analysis' }
        ]
      },
      {
        text: '02 基因克隆与载体构建',
        collapsed: false,
        items: [
          { text: '模块概览与清单', link: '/02-cloning-vector/' },
          { text: '02-1 高保真 PCR 与胶回收', link: '/02-cloning-vector/high-fidelity-pcr-gel-extraction' },
          { text: '02-2 载体线性化与无缝克隆', link: '/02-cloning-vector/vector-linearization-seamless-cloning' },
          { text: '02-3 大肠杆菌转化与菌落 PCR', link: '/02-cloning-vector/transformation-colony-pcr' }
        ]
      },
      {
        text: '03 蛋白定位与转录调控验证',
        collapsed: false,
        items: [
          { text: '模块概览与清单', link: '/03-regulation-assays/' },
          { text: '03-1 亚细胞定位观察', link: '/03-regulation-assays/subcellular-localization' }
        ]
      },
      {
        text: '04 植物遗传转化体系',
        collapsed: false,
        items: [
          { text: '模块概览与清单', link: '/04-transformation/' },
          { text: '04-2 菊花遗传转化体系', link: '/04-transformation/chrysanthemum-transformation' }
        ]
      },
      {
        text: '05 生物信息预测与表型统计',
        collapsed: false,
        items: [{ text: '模块概览与清单', link: '/05-bioinfo-stats/' }]
      }
    ],

    editLink: {
      pattern: 'https://github.com/MaYujing0107-plantbio/chrysanthemum-molbio-sop/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页'
    },

    socialLinks: [
      {
        icon: 'github',
        link: 'https://github.com/MaYujing0107-plantbio/chrysanthemum-molbio-sop'
      }
    ],

    footer: {
      message: '文档内容采用 CC BY-SA 4.0 协议 · 组件代码采用 MIT 协议',
      copyright: 'Copyright © 2026 Yujing Ma'
    },

    outline: {
      label: '本页目录',
      level: [2, 3]
    },
    docFooter: {
      prev: '上一页',
      next: '下一页'
    },
    lastUpdated: {
      text: '最后更新于'
    },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题'
  }
})
