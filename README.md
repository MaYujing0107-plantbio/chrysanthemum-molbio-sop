# ChrysoLab

[![Live Site](https://img.shields.io/badge/Live%20Site-GitHub%20Pages-38654B?logo=githubpages&logoColor=white)](https://mayujing0107-plantbio.github.io/chrysanthemum-molbio-sop/)
[![Deploy Status](https://github.com/MaYujing0107-plantbio/chrysanthemum-molbio-sop/actions/workflows/deploy.yml/badge.svg)](https://github.com/MaYujing0107-plantbio/chrysanthemum-molbio-sop/actions/workflows/deploy.yml)
[![License: CC BY-SA 4.0 & MIT](https://img.shields.io/badge/License-CC%20BY--SA%204.0%20%7C%20MIT-c99700)](./LICENSE)

> **ChrysoLab — Plant Molecular Biology Workbench**（药用菊花分子生物学实验手记）— Built with **VitePress (Vue 3 + TypeScript)** around **Plan · Execute · Contribute**.

- **Live Documentation Site:** https://mayujing0107-plantbio.github.io/chrysanthemum-molbio-sop/
- **Repository:** https://github.com/MaYujing0107-plantbio/chrysanthemum-molbio-sop

---

## Overview / 项目理念

ChrysoLab originated from molecular biology research on medicinal chrysanthemums. It aims to transform practical research experience into standardized, reproducible, and continuously evolving digital experimental workflows, fostering knowledge transfer within laboratories and open scientific collaboration.

ChrysoLab 起源于药用菊花分子生物学研究实践，旨在将科研经验转化为标准化、可复现、可持续迭代的数字实验流程，促进实验室知识传承与开放科研协作。所有公开内容均经过严格脱敏处理，不含未发表基因、引物序列或原始实验数据。

---

## Experimental Workflow

Modeled on the plant gene-function and transcriptional regulation paradigm widely published in *Horticulture Research*:

```mermaid
flowchart TB
    subgraph S1["Stage 1 · Candidate Mining & Multi-Omics Screening"]
        direction LR
        A1["Phenotyping / Metabolomics & Multi-Omics<br/>RNA-seq · Metabolome · WGCNA · Gene Family"]:::ext
        A2["Cis-Element & Regulator Prediction [Module 05]<br/>PlantCARE · JASPAR · Co-expression Network"]:::core
        A3["Spatiotemporal Expression Profiling [Module 01]<br/>Complex-Tissue RNA · RT · qPCR"]:::core
        A1 --> A2
        A1 --> A3
    end

    subgraph S2["Stage 2 · Cloning & Basic Molecular Characterization"]
        direction LR
        B1["CDS / Promoter Cloning & Vector Assembly [Module 02]<br/>High-Fidelity PCR · Gel Extraction · Digestion · Seamless Cloning"]:::core
        B2["Subcellular Localization & Transactivation [Module 03]<br/>N. benthamiana Transient · Yeast Assay"]:::core
        B3["Tissue Expression Localization (Extended)<br/>Promoter::GUS · In Situ Hybridization"]:::ext
        B1 --> B2
        B1 -.-> B3
    end

    subgraph S3["Stage 3 · Forward / Reverse Genetic Validation"]
        direction TB
        C1["Rapid Transient Assays (Weeks)<br/>Chrysanthemum Overexpression · VIGS"]:::ext
        C2["Stable Genetic Transformation [Module 04]<br/>Arabidopsis Heterologous · Chrysanthemum Stable"]:::core
        C3["Genome Editing & Knockdown (Extended)<br/>CRISPR/Cas9 · RNAi Lines"]:::ext
        C4["Molecular & Trait Verification [Modules 01 / 05]<br/>DNA/qPCR · Phenotyping · HPLC/LC-MS"]:::core
        C1 --> C4
        C2 --> C4
        C3 -.-> C4
    end

    subgraph S4["Stage 4 · Transcriptional & Protein Mechanism"]
        direction TB
        D1["DNA–Protein Regulation [Module 03]<br/>Y1H · Dual-LUC Reporter Assay"]:::core
        D2["Direct Binding Proof (Extended)<br/>EMSA · ChIP-qPCR · DAP-seq"]:::ext
        D3["Protein–Protein Interaction (Extended)<br/>Y2H · BiFC · LCI · Co-IP / Pull-down"]:::ext
        D4["PTMs & Protein Stability (Advanced)<br/>Phosphorylation · Ubiquitination · Cell-free"]:::ext
        D1 -.-> D2
        D3 -.-> D4
    end

    M["Regulatory Model & Breeding Application<br/>Signal / TF Complex → Target Gene → Specialized Metabolism / Agronomic Trait"]:::goal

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

    classDef core fill:#f3f6ef,stroke:#38654b,stroke-width:2px,color:#264b37
    classDef ext fill:#fdf7e7,stroke:#c59b27,stroke-width:1.5px,stroke-dasharray:5 4,color:#5c4508
    classDef goal fill:#38654b,stroke:#264b37,stroke-width:2px,color:#ffffff
```

> **Legend:** **Solid green** boxes denote core or planned bench SOPs in this manual (`Modules 01–05`). **Dashed gold** boxes denote extended mechanistic assays synthesized from *Horticulture Research* gene-function studies to guide broader experimental design—community contributions via `/contribute` are welcome.

---

## Core Design: Plan → Execute → Contribute

| Stage | Module | Problem Solved | Status |
| :--- | :--- | :--- | :--- |
| **Plan** | `<MasterMixCalc />` Dynamic Master-Mix Calculator | Real-time scaling by sample count `N`, extra tubes, and overage `%` with one-click clipboard copy | Live (`MasterMixCalc.vue`) |
| **Execute** | `<BenchSteps />` Bench-Side Execution Mode | High-contrast checklist for gloved use, stage grouping, embedded timers, `localStorage` persistence, and timestamped log export | Live (`BenchSteps.vue`) |
| **Contribute** | `<SopGenerator />` Zero-Git SOP Generator (`/contribute`) | Visual form → live Markdown preview → pre-filled GitHub Issue / PR / `.md` download | Live (`SopGenerator.vue`) |

---

## Module Index

| # | Module | Scope | Status | Docs |
| :--- | :--- | :--- | :--- | :--- |
| `01` | 核酸提取与表达分析 (RNA & qPCR) | Plant RNA extraction, QC, cDNA synthesis, qPCR setup & analysis | 3 SOPs live (complete) | [docs/01-rna-qpcr/](./docs/01-rna-qpcr/index.md) |
| `02` | 基因克隆与载体构建 (Cloning & Vector) | CDS/promoter cloning, vector assembly, colony PCR & verification | 3 SOPs live | [docs/02-cloning-vector/](./docs/02-cloning-vector/index.md) |
| `03` | 蛋白定位与转录调控验证 (Regulation Assays) | Tobacco transient localization, Dual-LUC, Y1H, yeast transactivation | 1 SOP live | [docs/03-regulation-assays/](./docs/03-regulation-assays/index.md) |
| `04` | 植物遗传转化体系 (Transformation) | *Arabidopsis* floral dip & *Chrysanthemum* genetic transformation | 1 SOP live | [docs/04-transformation/](./docs/04-transformation/index.md) |
| `05` | 生物信息预测与表型统计 (Bioinfo & Stats) | Cis-element / TF prediction, phenotyping standards & statistical plotting | Planned | [docs/05-bioinfo-stats/](./docs/05-bioinfo-stats/index.md) |

---

## Local Development

**Prerequisites:** Node.js 20+ (tested on Node 22/24) and npm.

```bash
# Install dependencies
npm install

# Start local dev server with HMR
npm run docs:dev

# Build static production site to docs/.vitepress/dist
npm run docs:build

# Preview production build locally
npm run docs:preview
```

Deployment to GitHub Pages is automated via [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) on every push to `main`.

---

## Contributing & Privacy Policy

- Read [CONTRIBUTING.md](./CONTRIBUTING.md) for zero-Git contribution options (Issue Forms, web editor, and upcoming `/contribute` generator).
- Strict desensitization policy: never commit unpublished gene names, specific primer sequences, raw sequencing/QC data, order receipts, or copyrighted vendor manuals/textbooks.

---

## License

Dual-licensed under [LICENSE](./LICENSE):
- **Documentation & assets:** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Source code & tooling:** MIT License (`Copyright © 2026 Yujing Ma`)
