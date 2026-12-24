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
    details: 嵌入 SOP 配方表上方，按样本数 N、额外备管数与损耗余量（如 +10%）实时换算各组分体积，支持单页多体系独立计算与一键复制配液清单。
  - icon: ⏱️
    title: Execute · 实验台执行模式
    details: 支持高对比度大字防误触勾选、多阶段分组导航、关键孵育/离心步骤内嵌倒计时与提示音、本地进度缓存及带时间戳实验记录导出。
  - icon: 🌱
    title: Contribute · 零 Git 门槛投稿
    details: 无需掌握命令行，交互式 SopGenerator 投稿生成器已在 /contribute 上线，支持表单实时预览 Markdown、一键导出并跳转 GitHub 提交 Issue / PR。
---

<div class="sop-home-section">

## 完整实验技术路线图

参考《园艺研究》（*Horticulture Research*）等高水平园艺植物基因功能研究范式，围绕“候选挖掘 → 克隆定性 → 功能验证 → 调控机制闭环 → 模型与育种”绘制全景技术路线，便于课题规划与按需取用：

```mermaid
flowchart TB
    subgraph S1["阶段一 · 候选基因挖掘与多组学筛选"]
        direction LR
        A1["表型 / 代谢物测定 & 多组学联合<br/>RNA-seq · 代谢组 · WGCNA · 基因家族鉴定"]:::ext
        A2["顺式元件与上游调控预测 [模块 05]<br/>PlantCARE · JASPAR · 共表达网络"]:::core
        A3["时空与处理表达谱初筛 [模块 01]<br/>复杂组织 RNA 提取 · 反转录 · qPCR"]:::core
        A1 --> A2
        A1 --> A3
    end

    subgraph S2["阶段二 · 基因克隆与基础分子特征"]
        direction LR
        B1["CDS / 启动子全长克隆与载体构建 [模块 02]<br/>高保真 PCR · 胶回收 · 酶切 · 无缝克隆 · 菌检"]:::core
        B2["亚细胞定位与转录活性验证 [模块 03]<br/>烟草叶片瞬时表达 · 酵母转录激活"]:::core
        B3["组织表达定位（进阶）<br/>启动子 GUS 染色 · 原位杂交"]:::ext
        B1 --> B2
        B1 -.-> B3
    end

    subgraph S3["阶段三 · 正/反向遗传功能验证"]
        direction TB
        C1["瞬时快速功能验证（周级）<br/>菊花花瓣/叶片瞬时过表达 · VIGS 沉默"]:::ext
        C2["稳定遗传转化体系 [模块 04]<br/>拟南芥异源过表达 · 菊花稳定转化"]:::core
        C3["精准基因编辑与干扰（进阶）<br/>CRISPR/Cas9 敲除 · RNAi 干扰"]:::ext
        C4["分子鉴定与表型/代谢确证 [模块 01 / 05]<br/>DNA/qPCR 鉴定 · 表型统计 · HPLC/LC-MS"]:::core
        C1 --> C4
        C2 --> C4
        C3 -.-> C4
    end

    subgraph S4["阶段四 · 上下游分子调控机制解析"]
        direction TB
        D1["DNA–蛋白转录调控 [模块 03]<br/>酵母单杂交 Y1H · 双荧光素酶 Dual-LUC"]:::core
        D2["直接结合深度确证（进阶）<br/>EMSA 凝胶迁移 · ChIP-qPCR · DAP-seq"]:::ext
        D3["蛋白–蛋白互作与复合体（进阶）<br/>Y2H · BiFC · LCI 互补 · Co-IP / Pull-down"]:::ext
        D4["翻译后修饰与蛋白稳定性（高阶）<br/>磷酸化 · 泛素化 · 体外降解（Cell-free）"]:::ext
        D1 -.-> D2
        D3 -.-> D4
    end

    M["构建分子调控模型与育种应用<br/>信号 / 转录因子复合体 → 下游靶基因 → 次生代谢 / 农艺性状"]:::goal

    A2 --> B1
    A3 --> B1
    B1 --> C1
    B1 --> C2
    B1 -.-> C3
    B2 --> D1
    B2 -.-> D3
    C4 --> M
    D1 --> M
    D2 -.-> M
    D3 -.-> M
    D4 -.-> M
    S3 ~~~ S4

    classDef core fill:#e8f5ee,stroke:#2e7d5b,stroke-width:2px,color:#173b2c
    classDef ext fill:#fdf7e7,stroke:#c59b27,stroke-width:1.5px,stroke-dasharray:5 4,color:#5c4508
    classDef goal fill:#2e7d5b,stroke:#1d533c,stroke-width:2px,color:#ffffff
```

> **图例说明**：<span class="sop-badge">实线绿色</span> 为本手册已收录或规划中的课题组实战 SOP（标注模块 `01–05`）；<span class="sop-badge sop-badge--gold">虚线金色</span> 为参考《园艺研究》（*Horticulture Research*）等高水平园艺基因功能研究论文补全的进阶机制实验，供读者搭建完整课题设计，并欢迎通过 [在线投稿](/contribute) 共同补充对应 SOP。

### 实验组合参考指南（《园艺研究》常用研究范式）

| 研究目标 / 阶段 | 推荐核心实验组合 | 进阶加分证据（参考《园艺研究》范式） |
| :--- | :--- | :--- |
| 候选基因初筛与表型关联 | `RNA-seq / 代谢组 + WGCNA + 顺式元件预测 + qPCR 时空表达谱` | 多时期/多处理联合分析 + 基因家族系统进化 |
| 基因功能验证闭环（常规硕士/课题推进） | `全长克隆 + 亚细胞定位/转录激活 + 拟南芥/菊花转化 + qPCR 与表型统计 + Y1H + Dual-LUC` | 菊花瞬时过表达 / VIGS 快速反向验证（数周内见表型） |
| 高水平期刊分子机制深度解析 | `上述功能闭环 + EMSA（体外）& ChIP-qPCR（体内）双证结合` | `Y2H + BiFC/LCI + Co-IP` 解析互作复合体、`CRISPR/Cas9` 敲除、`LC-MS` 靶向代谢定量 |

## 五大核心实验模块

| 模块编号 | 模块主题 | 核心覆盖内容 | 当前状态 |
| :--- | :--- | :--- | :--- |
| `01` | [核酸提取与表达分析](/01-rna-qpcr/) | 植物总 RNA 提取与质检、cDNA 合成、qPCR 体系与数据分析 | <span class="sop-badge">已上线 2 篇 · 持续扩充</span> |
| `02` | [基因克隆与载体构建](/02-cloning-vector/) | CDS/启动子全长克隆、载体组装方法、菌检与测序验证 | <span class="sop-badge">已上线 3 篇 · 模块完备</span> |
| `03` | [蛋白定位与转录调控验证](/03-regulation-assays/) | 烟草瞬时转化与亚细胞定位、Dual-LUC、酵母单杂（Y1H）、转录激活验证 | <span class="sop-badge sop-badge--gold">大纲就绪 · 待填充</span> |
| `04` | [植物遗传转化体系](/04-transformation/) | 拟南芥花序侵染与筛选、菊花遗传转化体系流程 | <span class="sop-badge sop-badge--gold">大纲就绪 · 待填充</span> |
| `05` | [生物信息预测与表型统计](/05-bioinfo-stats/) | 启动子顺式元件与 TF 调控预测、表型测定与统计作图规范 | <span class="sop-badge sop-badge--gold">大纲就绪 · 待填充</span> |

## 可重复性与脱敏规范

> [!IMPORTANT]
> 本站点为 **Public 公开仓库**。所有 SOP 聚焦可复现的通用体系参数、非模式植物（药用菊花）前处理经验与质控标准；**严禁收录**未发表基因名、具体引物序列、原始测序/质控数据或个人隐私信息。已验证试剂盒型号均注明“可替换同类试剂”。

查看 [SOP 写作模板](/templates/sop-template) 或前往 [在线投稿](/contribute) 了解参与方式；如需英文项目简介，请访问 [About (EN)](/about)。

</div>
