# About ChrysoLab

> **ChrysoLab** — *Plant Molecular Biology Workbench*（药用菊花分子生物学实验手记），由 **Yujing Ma** 发起并维护，保留 **Plan · Execute · Contribute** 核心协作理念。

## 项目理念 / Mission

ChrysoLab 起源于药用菊花分子生物学研究实践，旨在将科研经验转化为标准化、可复现、可持续迭代的数字实验流程，促进实验室知识传承与开放科研协作。

ChrysoLab originated from molecular biology research on medicinal chrysanthemums. It aims to transform practical research experience into standardized, reproducible, and continuously evolving digital experimental workflows, fostering knowledge transfer within laboratories and open scientific collaboration.

## Motivation

In academic plant biology labs—especially when working with non-model medicinal species such as *Chrysanthemum morifolium*—critical troubleshooting insights often live inside scattered documents, local folders, or word-of-mouth handoffs. When senior graduate students graduate, new members routinely repeat avoidable mistakes.

This project addresses that gap by turning tacit lab knowledge into a **searchable, version-controlled, bench-ready web manual** built with modern static site engineering and zero recurring infrastructure cost.

## Language Strategy

- **Protocols (Chinese):** Kept in concise Chinese so lab members can read, execute, and update procedures with minimal maintenance overhead.
- **Project Front Door (English):** This `About` page and the repository `README.md` provide an English overview for international academic collaboration, graduate applications, and open-science discoverability.

## Core Design: Plan → Execute → Contribute

| Stage | Interactive Component | Goal |
| :--- | :--- | :--- |
| **Plan** | `<MasterMixCalc />` | Scale reaction master mixes in real time by sample count `N` and overage percentage, with one-click clipboard copy. |
| **Execute** | `<BenchSteps />` | High-contrast checklist for gloved bench use, embedded incubation/centrifugation timers, `localStorage` state recovery, and timestamped log export. |
| **Contribute** | `<SopGenerator />` | Zero-Git visual Markdown builder that routes directly to GitHub web PRs, pre-filled Issues, or local `.md` downloads. |

The technical contract for these interactive components is documented in `COMPONENTS_SPEC.md` in the repository root.

## Experimental Scope (5 Core Modules)

```mermaid
flowchart LR
    A[TF & Promoter Prediction] --> B[Full-Length Cloning & Vector Construction]
    B --> C[Localization / Y1H / Transactivation / Dual-LUC]
    B --> D[Arabidopsis & Chrysanthemum Transformation]
    D --> E[RNA Extraction & qPCR]
    D --> F[Phenotyping & Statistics]
```

1. **[01 — RNA Extraction & Expression Analysis](/01-rna-qpcr/):** Plant RNA extraction and QC, reverse transcription, qPCR setup, and expression analysis.
2. **[02 — Gene Cloning & Vector Construction](/02-cloning-vector/):** Full-length CDS/promoter cloning, vector assembly, colony PCR, and sequencing verification.
3. **[03 — Subcellular Localization & Transcriptional Regulation](/03-regulation-assays/):** *Nicotiana benthamiana* transient expression, Dual-LUC assays, yeast one-hybrid (Y1H), and yeast transactivation assays.
4. **[04 — Plant Genetic Transformation](/04-transformation/):** *Arabidopsis* floral dip and selection, plus *Chrysanthemum* genetic transformation workflows.
5. **[05 — Bioinformatics Prediction & Phenotypic Statistics](/05-bioinfo-stats/):** Cis-regulatory element / TF prediction, phenotyping standards, and reproducible plotting.

## Privacy, Desensitization & Reproducibility

Because this repository is public from day one, every protocol follows strict rules:
- **Included:** Validated workflow parameters, plant tissue preprocessing tips, QC criteria, safe stopping points, and troubleshooting tables (validated reagent kits are labeled as replaceable equivalents).
- **Excluded:** Unpublished gene identifiers, specific primer sequences, raw sequencing/metabolomics/QC reports, commercial order receipts, internal germplasm logs, and copyrighted textbooks or vendor manuals.

## Tech Stack & Licensing

- **Framework:** [VitePress](https://vitepress.dev/) (Vue 3 + TypeScript + built-in local search)
- **Diagrams:** [Mermaid](https://mermaid.js.org/) (client-side dark/light-aware rendering)
- **Hosting & CI/CD:** GitHub Pages + GitHub Actions (100% static, zero backend maintenance)
- **Licensing:** Dual-licensed — documentation & assets under **CC BY-SA 4.0**, source code & tooling under **MIT License**.

## Links

- **GitHub Repository:** [MaYujing0107-plantbio/chrysanthemum-molbio-sop](https://github.com/MaYujing0107-plantbio/chrysanthemum-molbio-sop)
- **Author Profile:** [MaYujing0107-plantbio](https://github.com/MaYujing0107-plantbio)
- **Standard SOP Template:** [SOP 写作模板](/templates/sop-template)
