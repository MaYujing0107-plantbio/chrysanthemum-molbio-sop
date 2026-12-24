# Medicinal Chrysanthemum Molecular Biology Lab Manual

[![Live Site](https://img.shields.io/badge/Live%20Site-GitHub%20Pages-2e7d5b?logo=githubpages&logoColor=white)](https://mayujing0107-plantbio.github.io/chrysanthemum-molbio-sop/)
[![Deploy Status](https://github.com/MaYujing0107-plantbio/chrysanthemum-molbio-sop/actions/workflows/deploy.yml/badge.svg)](https://github.com/MaYujing0107-plantbio/chrysanthemum-molbio-sop/actions/workflows/deploy.yml)
[![License: CC BY-SA 4.0 & MIT](https://img.shields.io/badge/License-CC%20BY--SA%204.0%20%7C%20MIT-c99700)](./LICENSE)

> **药用菊花分子生物学实验手册** — An open, living wet-lab SOP platform built with **VitePress (Vue 3 + TypeScript)** for reproducible plant molecular biology workflows and seamless lab knowledge transfer.

- **Live Documentation Site:** https://mayujing0107-plantbio.github.io/chrysanthemum-molbio-sop/
- **Repository:** https://github.com/MaYujing0107-plantbio/chrysanthemum-molbio-sop

---

## Overview / 项目简介

This repository transforms scattered bench notes into a structured, searchable, and interactive laboratory manual tailored for **medicinal chrysanthemum (*Chrysanthemum morifolium*)** research. All protocols are written in Chinese to minimize long-term maintenance friction for lab members, while the repository front door and About page are presented in English for international academic communication.

本项目将零散的实验记录升级为可检索、可交互、可传承的**活体实验台 SOP 站点**。正文采用纯中文便于课题组持续维护，同时提供英文 `README` 与 `About` 页面用于学术展示与交流。所有公开内容均经过严格脱敏处理，不含未发表基因、引物序列或原始实验数据。

---

## Experimental Workflow

```mermaid
flowchart LR
    A[Transcriptional Regulation Prediction] --> B[Full-Length Cloning & Vector Construction]
    B --> C[Subcellular Localization / Y1H / Transactivation / Dual-LUC]
    B --> D[Arabidopsis & Chrysanthemum Transformation]
    D --> E[RNA Extraction & qPCR Validation]
    D --> F[Phenotyping & Statistical Analysis]
```

---

## Core Design: Plan → Execute → Contribute

| Stage | Module | Problem Solved | Status |
| :--- | :--- | :--- | :--- |
| **Plan** | `<MasterMixCalc />` Dynamic Master-Mix Calculator | Real-time scaling by sample count `N` and overage `%` with one-click clipboard copy | Spec ready (`COMPONENTS_SPEC.md`) |
| **Execute** | `<BenchSteps />` Bench-Side Execution Mode | High-contrast checklist for gloved use, embedded incubation timers, `localStorage` persistence, and timestamped log export | Spec ready (`COMPONENTS_SPEC.md`) |
| **Contribute** | `<SopGenerator />` Zero-Git SOP Generator (`/contribute`) | Visual form → live Markdown preview → pre-filled GitHub Issue / PR / `.md` download | Spec ready (`COMPONENTS_SPEC.md`) |

---

## Module Index

| # | Module | Scope | Docs |
| :--- | :--- | :--- | :--- |
| `01` | 核酸提取与表达分析 (RNA & qPCR) | Plant RNA extraction, QC, cDNA synthesis, qPCR setup & analysis | [docs/01-rna-qpcr/](./docs/01-rna-qpcr/index.md) |
| `02` | 基因克隆与载体构建 (Cloning & Vector) | CDS/promoter cloning, vector assembly, colony PCR & verification | [docs/02-cloning-vector/](./docs/02-cloning-vector/index.md) |
| `03` | 蛋白定位与转录调控验证 (Regulation Assays) | Tobacco transient localization, Dual-LUC, Y1H, yeast transactivation | [docs/03-regulation-assays/](./docs/03-regulation-assays/index.md) |
| `04` | 植物遗传转化体系 (Transformation) | *Arabidopsis* floral dip & *Chrysanthemum* genetic transformation | [docs/04-transformation/](./docs/04-transformation/index.md) |
| `05` | 生物信息预测与表型统计 (Bioinfo & Stats) | Cis-element / TF prediction, phenotyping standards & statistical plotting | [docs/05-bioinfo-stats/](./docs/05-bioinfo-stats/index.md) |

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
