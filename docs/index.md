---
layout: home

hero:
  name: 药用菊花分子生物学实验手册
  text: 活体实验台 SOP 站点
  tagline: 面向课题组传承与可重复性研究的标准化方案库 — Plan · Execute · Contribute
  actions:
    - theme: brand
      text: 开始查阅 SOP
      link: /01-rna-qpcr/
    - theme: alt
      text: 在线投稿 / Contribute
      link: /contribute
    - theme: alt
      text: English Overview
      link: /about

features:
  - icon: 🧪
    title: Plan · 动态体系计算器
    details: 嵌入 SOP 配方表上方，按样本数 N 与损耗余量（如 +10%）实时换算各组分体积，一键复制实验台配液清单。（组件规范已就绪，即将上线）
  - icon: ⏱️
    title: Execute · 实验台执行模式
    details: 支持高对比度大字防误触勾选、关键孵育/离心步骤内嵌倒计时与提示音、本地进度缓存及带时间戳记录导出。（组件规范已就绪，即将上线）
  - icon: 🌱
    title: Contribute · 零 Git 门槛投稿
    details: 无需掌握命令行，通过可视化表单或 GitHub Issue 模板即可提交新 SOP 与踩坑经验，支持网页预览与一键导出 Markdown。
---

<div class="sop-home-section">

## 完整实验技术路线图

```mermaid
flowchart LR
    A[转录调控预测] --> B[全长克隆与载体构建]
    B --> C[亚细胞定位 / 酵母单杂 / 转录激活 / 双荧光素酶]
    B --> D[拟南芥 / 菊花遗传转化]
    D --> E[RNA 提取 / qPCR 表达验证]
    D --> F[表型数据统计与分析]
```

## 五大核心实验模块

| 模块编号 | 模块主题 | 核心覆盖内容 | 当前状态 |
| :--- | :--- | :--- | :--- |
| `01` | [核酸提取与表达分析](/01-rna-qpcr/) | 植物总 RNA 提取与质检、cDNA 合成、qPCR 体系与数据分析 | <span class="sop-badge sop-badge--gold">大纲就绪 · 待填充</span> |
| `02` | [基因克隆与载体构建](/02-cloning-vector/) | CDS/启动子全长克隆、载体组装方法、菌检与测序验证 | <span class="sop-badge sop-badge--gold">大纲就绪 · 待填充</span> |
| `03` | [蛋白定位与转录调控验证](/03-regulation-assays/) | 烟草瞬时转化与亚细胞定位、Dual-LUC、酵母单杂（Y1H）、转录激活验证 | <span class="sop-badge sop-badge--gold">大纲就绪 · 待填充</span> |
| `04` | [植物遗传转化体系](/04-transformation/) | 拟南芥花序侵染与筛选、菊花遗传转化体系流程 | <span class="sop-badge sop-badge--gold">大纲就绪 · 待填充</span> |
| `05` | [生物信息预测与表型统计](/05-bioinfo-stats/) | 启动子顺式元件与 TF 调控预测、表型测定与统计作图规范 | <span class="sop-badge sop-badge--gold">大纲就绪 · 待填充</span> |

## 可重复性与脱敏规范

> [!IMPORTANT]
> 本站点为 **Public 公开仓库**。所有 SOP 聚焦可复现的通用体系参数、非模式植物（药用菊花）前处理经验与质控标准；**严禁收录**未发表基因名、具体引物序列、原始测序/质控数据或个人隐私信息。已验证试剂盒型号均注明“可替换同类试剂”。

查看 [SOP 写作模板](/templates/sop-template) 或前往 [在线投稿](/contribute) 了解参与方式；如需英文项目简介，请访问 [About (EN)](/about)。

</div>
