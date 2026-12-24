# 01-2 gDNA 去除与 cDNA 第一链合成（All-in-One 反转录）

> - **版本**：`v1.0.0`
> - **适用物种 / 体系**：药用菊花等植物总 RNA（适用于后续 SYBR Green / 探针法 qPCR）
> - **最后验证日期**：`2026-12-24`
> - **维护者 / 贡献者**：`@MaYujing0107-plantbio`
> - **难度 / 耗时**：简单 / 约 25–30 min（含加样与上机 `15–20 min`）

## 1. 实验原理与适用场景

本方案采用 **All-in-One 一步法** 反转录体系：在同一反应管中同时完成基因组 DNA（gDNA）去除与 cDNA 第一链合成，显著减少开盖移液次数和交叉污染风险，适合 RNA 纯度高、gDNA 残留较低的批量样本快速处理。

> [!NOTE]
> 本文中 **`AG11728`（Ver.2）** 20 µL 反应体系各组分体积与标准热循环参数参考了艾科瑞生物（Accurate Biology）官方公开说明书，具体操作前请以所用批次随盒纸质说明书核对为准。

- **上样模板要求**：在 `20 µL` 反应体系中，后续用于 SYBR 法 qPCR 时建议投入 **Total RNA `≤ 1 µg`**（可按最低浓度样品统一等质量投样）。

## 2. 时间预估与安全停顿点（Safe Stopping Points）

- **模板体积核算与预混液配制**（约 10 min）：依据 NanoDrop 实测浓度计算各样 RNA 体积并冰上配制 `N + 1` 预混液。
- **上机反转录反应**（约 15–20 min）：PCR 仪自动运行，结束后可短暂休整。
- **产物保存**：**停顿点**——合成的 cDNA 产物直接用于 qPCR，或置于 **`-20°C` 冰箱保存**备用。

## 3. 试剂、耗材与关键仪器

> 已验证试剂盒/型号仅供复现参考，可按实验条件替换为同类试剂。

| 类别 | 名称 | 规格 / 浓度 / 型号（可选） | 备注 |
| :--- | :--- | :--- | :--- |
| 试剂盒 | Evo M-MLV 反转录预混型试剂盒（含去除 gDNA，用于 qPCR） | `AG11728`（Ver.2） | 已验证方案，可替换同类试剂 |
| 组分 | gDNA Clean Reaction Mix Ver.2 | 盒内配套 | 甘油浓度高，使用前先瞬离轻柔吸打 |
| 组分 | 5× Evo M-MLV RT Reaction Mix Ver.2 | 盒内配套 | 含 RTase、RNase Inhibitor、dNTP、Oligo dT/Random 引物 |
| 对照 | NRT Control Reaction Mix | 盒内配套（选做） | 不含反转录酶，用于无反转录对照（No-RT Control） |
| 耗材 | RNase-free PCR 八联管 / 单管与枪头 | `0.2 mL` | 全程冰上操作防降解 |
| 仪器 | PCR 仪 / 热循环仪 | 支持 `20 µL` 反应与热盖 | 提前确认可用程序 |

### 实验前准备（可选）

- 依据上一步 [复杂组织总 RNA 提取与质量检测](/01-rna-qpcr/complex-tissue-rna-extraction) 的 NanoDrop 浓度，提前用表格算好每个样本投入相同质量（如 `500 ng` 或 `1 µg`）所需的 RNA 体积 `X µL` 与对应补水量 `14 - X µL`。
- 所有含酶 Mix 使用前**短暂离心**将液体收集至管底，冰上放置待用。

## 4. 反应体系配制（可嵌入一个或多个 `<MasterMixCalc />`）

### 4.1 标准 `20 µL` All-in-One 反应体系（冰上配制）

- 推荐按实际反应管数 **`N + 1`** 配制预混液，分装后再逐管加入对应体积的 RNA 与 `RNase-free Water`（确保总体积为 `20 µL`）。

| 组分名称 | 单管体积 (`1×`) | 终浓度 / 用量说明 | 备注 |
| :--- | :--- | :--- | :--- |
| gDNA Clean Reaction Mix Ver.2 | `2 µL` | `1×` | 可先入预混液 |
| 5× Evo M-MLV RT Reaction Mix Ver.2 | `4 µL` | `1×` | 可先入预混液 |
| Total RNA 模板 | `X µL` | `≤ 1 µg`（SYBR qPCR 建议） | 逐管单独加入 |
| RNase-free Water | `14 - X µL` | 补齐至 `20 µL` | 逐管单独补齐 |
| **反应总体积** | **`20 µL`** | — | — |

<!-- COMPONENT_READY:
<MasterMixCalc
  title="AG11728 Ver.2 All-in-One 反转录体系（20 µL）"
  :default-samples="9"
  :default-extra-reactions="1"
  :default-overage="0"
  :reagents="[
    { name: 'gDNA Clean Reaction Mix Ver.2', perReaction: 2, unit: 'µL', note: '含去 gDNA 组分，先短暂离心' },
    { name: '5× Evo M-MLV RT Reaction Mix Ver.2', perReaction: 4, unit: 'µL', note: '甘油浓度高，轻柔吹打忌起泡' },
    { name: 'Total RNA 模板 (≤ 1 µg)', perReaction: 2, unit: 'µL', note: '按实测浓度折算，逐管加入', perTubeOnly: true },
    { name: 'RNase-free Water（补足至 20 µL）', perReaction: 12, unit: 'µL', note: '实际按 14 - RNA 体积逐管补齐', perTubeOnly: true }
  ]"
  hint="预混液包含 2 µL gDNA Clean Mix + 4 µL 5× RT Mix（合计 6 µL/管）；按 N+1 配好分装后再逐管补齐 RNA 与无酶水至 20 µL。若样品体积一致，也可将无酶水一并预混。"
/>
-->

> [!TIP]
> **备选两步法（gDNA 残留较高时）**：先配 Step 1（`gDNA Clean Reaction Mix Ver.2` `2 µL` + `Total RNA ≤ 1 µg` + `RNase-free Water` 补齐至 `16 µL`），`42°C` 孵育 `2 min` 后置冰上；再直接加入 `4 µL 5× Evo M-MLV RT Reaction Mix Ver.2`（总体系 `20 µL`），进入下方反转录温控程序。

### PCR / 仪器运行程序

| 步骤 | 温度 | 时间 | 循环数 | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| 反转录与 gDNA 去除 | `37°C` | `15 min` | `1` | 合成第一链 cDNA |
| 酶热失活 | `85°C` | `5–15 sec` | `1` | 以所用批次说明书为准 |
| 保存 | `4°C` | `Hold` | — | 结束后取出转 `-20°C` |

## 5. 分步操作流程（可嵌入 `<BenchSteps />`）

1. **核算模板量与管数**：依据 RNA 浓度计算各样等质量投样体积（`Total RNA ≤ 1 µg`）及对应补水量，确认总反应管数（如做 `NRT` 无反转录阴性对照请额外预留 1 管）。
2. **冰上配制 `N + 1` 预混液**：将 `gDNA Clean Reaction Mix Ver.2` 与 `5× Evo M-MLV RT Reaction Mix Ver.2` 短暂离心后，按管数 `+1` 在冰上混合，轻柔吹打混匀（**切忌剧烈涡旋起泡**）。
3. **分装并逐管加样**：向预冷 PCR 管中分装预混液（每管 `6 µL`），随后逐管加入计算好的 `RNase-free Water` 与 `Total RNA`，轻柔吹打混匀并低速瞬时离心至管底。
4. **上机运行程序**：置 PCR 仪运行 `37°C 15 min → 85°C 5–15 sec → 4°C Hold`（全程约 `15–20 min`，请确认仪器上已设置好对应程序参数）。
5. **取出保存与关机**：反应完成后及时取出 PCR 管，按实验室仪器规范关闭 PCR 仪；cDNA 产物置 **`-20°C` 冰箱保存（安全停顿点）**，可供后续 qPCR 使用。

<!-- COMPONENT_READY:
<BenchSteps
  protocol-id="01-2-all-in-one-rt"
  title="All-in-One 反转录分步执行"
  :steps="[
    { id: 'rt-1', stage: 'A. 体系核算与冰上配液', title: '核算 RNA 上样体积与管数', detail: '按实测浓度折算等质量 Total RNA（≤ 1 µg/20 µL），计算补水量（14 - X µL）并预留对照管。' },
    { id: 'rt-2', stage: 'A. 体系核算与冰上配液', title: '冰上配制 N+1 预混液', detail: '短暂离心 gDNA Clean Mix 与 5× RT Mix，按 N+1 混合，轻柔吹打混匀避免起泡。', tip: '如需做无反转录对照（No-RT Control），单独用 NRT Control Reaction Mix 替代 5× RT Mix。' },
    { id: 'rt-3', stage: 'A. 体系核算与冰上配液', title: '分装并逐管加模板与水', detail: '每管分装预混液 6 µL，再分别加入无酶水与 RNA 模板至总体积 20 µL，轻吹混匀并瞬离收集至管底。' },
    { id: 'rt-4', stage: 'B. 上机反应与保存', title: '运行反转录程序', detail: '运行 37°C 15 min → 85°C 5-15 sec → 4°C Hold（总耗时约 15-20 min）。', timerSeconds: 900, timerLabel: '37°C 反转录 15 min' },
    { id: 'rt-5', stage: 'B. 上机反应与保存', title: '规范关机并保存 cDNA', detail: '取出产物，按仪器规范关闭 PCR 仪；cDNA 产物置于 -20°C 保存备用。', safeStop: true }
  ]"
/>
-->

## 6. 预期结果与质控标准

- **不建议直接用 NanoDrop 测 cDNA 浓度**：产物中残留引物、dNTP 及缓冲盐离子，紫外读数无法真实反映有效 cDNA 含量。
- **下游质控方式**：通过后续 qPCR 内参基因 Ct 值稳定性（各重复间 Ct 偏差小）、熔解曲线单峰以及 `NRT` 无反转录阴性对照无扩增（或 Ct 远高于样品）验证反转录质量与 gDNA 去除效果。

## 7. 常见踩坑与 Troubleshooting

| 现象 | 可能原因 | 排查与解决方案 |
| :--- | :--- | :--- |
| qPCR `NRT` 对照出现较早扩增峰 | 样本 gDNA 残留偏高，一步法去除不够彻底 | 改用本页「备选两步法」（先 `42°C 2 min` 独立消化 gDNA 再加 `5× RT Mix`）或复查上游 DNase I 柱上消化步骤 |
| 重复管间内参 Ct 波动明显 | 酶 Mix 粘度大、吸取挂壁起泡或分装不均 | 吸取前务必短暂离心；慢吸慢打并按 `N + 1` 配足预混液 |
| 总体积加样后超过 `20 µL` | 计算补水量时漏减预混液或 RNA 体积 | 核对：`2 + 4 + RNA(X) + H2O(14-X) = 20 µL`；高浓度 RNA 建议先适度稀释再投样 |

## 8. 版本更新日志（Changelog）

- `2026-12-24` (`v1.0.0`)：基于课题组实测流程并核对艾科瑞 AG11728 Ver.2 官方公开说明书参数整理上线；预埋 `<MasterMixCalc />` 与 `<BenchSteps />` 组件接口。

---

上一步：[01-1 复杂植物组织总 RNA 提取与质量检测](/01-rna-qpcr/complex-tissue-rna-extraction)
