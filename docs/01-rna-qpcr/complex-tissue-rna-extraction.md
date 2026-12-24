# 01-1 复杂植物组织总 RNA 提取与质量检测

> - **版本**：`v1.0.0`
> - **适用物种 / 体系**：药用菊花等富含多糖、多酚的复杂植物组织
> - **最后验证日期**：`2026-12-24`
> - **维护者 / 贡献者**：`@MaYujing0107-plantbio`
> - **难度 / 耗时**：中等 / 约 1.5–2 小时（按常规批量 8–9 个样品估算）

## 1. 实验原理与适用场景

药用菊花叶片、花序等复杂组织富含多糖、多酚及次生代谢产物，常规裂解液提取易发生粘稠堵柱、氧化褐变或盐离子残留（导致 `A260/A230` 偏低）。本方案基于 **PPS → PA-2 预处理除杂路线**，先在低温下沉淀去除多糖、多酚及大分子蛋白杂质，再以含氧化保护剂（50× DTT Solution）的 **Buffer RLS** 充分裂解并结合硅胶膜离心柱，配合柱上 **DNase I** 消化去除基因组 DNA（gDNA），最终获得可直接用于 [All-in-One 反转录与 qPCR](/01-rna-qpcr/all-in-one-reverse-transcription) 的高纯度总 RNA。

- **适用场景**：药用菊花不同组织或发育时期的总 RNA 提取、常规 qPCR 表达定量及转录组前处理质检。
- **单样起始量**：`50–100 mg` 液氮研磨细粉（约相当于 `1.5 mL` 离心管尖端 `1/3` 体积；过多易裂解不充分，过少则洗脱浓度偏低）。

## 2. 时间预估与安全停顿点（Safe Stopping Points）

- **前处理与裂解**（约 30–40 min）：预冷离心机、液氮研磨、PPS/PA-2 预处理及 RLS + DTT 裂解。此阶段前两步（PPS、PA-2）**无安全停顿点**，RNA 降解风险最高，须连续快速操作。
- **上柱、洗涤与 DNase I 消化**（约 40–50 min）：过柱结合、RWA/RWB 洗涤、DNase I 室温静置 15 min 与二次洗涤。
- **洗脱与质检**（约 15–20 min）：除醇空转、洗脱、NanoDrop 定量（**停顿点**：合格 RNA 可分装后于 `-80°C` 长期保存，避免反复冻融）。

## 3. 试剂、耗材与关键仪器

> 已验证试剂盒/型号仅供复现参考，可按实验条件替换为同类试剂。

| 类别  | 名称                      | 规格 / 浓度 / 型号（可选）                            | 备注                        |
| :-- | :---------------------- | :------------------------------------------ | :------------------------ |
| 试剂盒 | SteadyPure 植物 RNA 提取试剂盒 | `AG21019`（复杂组织路线 PPS → PA-2 → RLS）          | 已验证方案，可替换同类试剂             |
| 试剂  | 无水乙醇                    | 分析纯                                         | 需提前按说明加入 `Buffer RWB` 并标注 |
| 试剂  | RNase-free Water        | —                                           | 预混液用冰上管；**洗脱用单独常温管**      |
| 试剂  | 液氮                      | 足量                                          | 用于低温研磨及样品暂存防冻融            |
| 耗材  | RNase-free 离心管与吸附柱      | `1.5 mL` / `2.0 mL` / Plant RNA Mini Column | 全程使用无酶耗材                  |
| 仪器  | 高速冷冻离心机                 | 支持 `12,000 rpm`、`4°C`                       | 提前开机预冷                    |
| 仪器  | 桌面小型离心机                 | 支持室温 `12,000 rpm`                           | 后续室温离心步骤更高效               |
| 仪器  | NanoDrop 微量分光光度计        | —                                           | 选核酸检测 → RNA 模式，无酶水调零      |

### 实验前准备（可选）

- 穿好实验服、戴口罩与一次性手套，清洁实验台面以减少 RNase 污染。
- 提前开启高速冷冻离心机，设置转子号、转速并预冷至 `4°C`（预冷完毕会提示，暂勿开盖）。
- 确认 `Buffer RWB` 已按瓶身规定加入指定体积无水乙醇并做好标注。
- 将以下试剂置于**冰上**待用：现配 `Buffer RLS + 50× DTT Solution`、`DNase I`、`10× DNase I Buffer`、预混用 `RNase-free Water`；**另外单取 1 管 `RNase-free Water` 放室温**供最终洗脱使用（低温水会降低 RNA 洗脱得率）。

## 4. 反应体系配制

本方案当日需现配 **2 组工作液**（示例按 `N = 9` 样、`+10%` 损耗余量计算；正式配液时请按实际样本数调整）。

### 4.1 工作液 A：`Buffer RLS + 50× DTT Solution`（当天现配，用完弃置不回瓶）

- 配比规则：每 `1 mL Buffer RLS` 加入 `20 µL 50× DTT Solution`（即每 `500 µL` 反应对应 `10 µL 50× DTT`）。

| 组分名称 | 单管体积 (`1×`) | 参考总配液量（`N = 9`, `+10%`） | 备注 |
| :--- | :--- | :--- | :--- |
| Buffer RLS | `500 µL` | `4950 µL`（约 `5.0 mL`） | 当天现配，勿回瓶 |
| 50× DTT Solution | `10 µL` | `99 µL`（约 `100 µL`） | 按 `20 µL / mL Buffer RLS` 加入 |
| **预混液合计** | **`510 µL`** | **`5049 µL`** | 短暂涡旋混匀，置冰上待用 |

<MasterMixCalc
  title="工作液 A：Buffer RLS + 50× DTT Solution（现配现用）"
  :default-samples="9"
  :default-overage="10"
  :reagents="[
    { name: 'Buffer RLS', perReaction: 500, unit: 'µL', note: '当天现配，用完弃置不回瓶' },
    { name: '50× DTT Solution', perReaction: 10, unit: 'µL', note: '20 µL / mL Buffer RLS，氧化保护剂' }
  ]"
  hint="在 RNase-free 管中先加 Buffer RLS，再加 50× DTT Solution，短暂涡旋混匀后置于冰上。"
/>

### 4.2 工作液 B：`DNase I` 柱上消化反应液（冰上配制，每柱 `50 µL`）

| 组分名称 | 单管体积 (`1×`) | 参考总配液量（`N = 9`, `+10%`） | 备注 |
| :--- | :--- | :--- | :--- |
| DNase I | `4 µL` | `39.6 µL`（取 `40 µL`） | 冰上操作，轻柔混匀 |
| 10× DNase I Buffer | `5 µL` | `49.5 µL`（取 `50 µL`） | — |
| RNase-free Water | `41 µL` | `405.9 µL`（取 `410 µL`） | 冰上无酶水 |
| **预混液合计** | **`50 µL`** | **`495 µL`（约 `500 µL`）** | 冰上待用，便于每柱分装 `50 µL` |

<MasterMixCalc
  title="工作液 B：DNase I 柱上消化反应液（50 µL / 柱）"
  :default-samples="9"
  :default-overage="10"
  :reagents="[
    { name: 'DNase I', perReaction: 4, unit: 'µL', note: '冰上操作，轻柔混匀避免起泡' },
    { name: '10× DNase I Buffer', perReaction: 5, unit: 'µL' },
    { name: 'RNase-free Water', perReaction: 41, unit: 'µL', note: '使用冰上无酶水配制' }
  ]"
  hint="现配现用，置于冰上待柱上消化步骤加入吸附膜中央。"
/>

## 5. 分步操作流程

### A. 工作区与个人准备
1. **个人防护与台面准备**：穿戴实验服、口罩与一次性手套，清理实验台面；提前预冷高速冷冻离心机至 `4°C`。
2. **试剂就位**：将现配 `Buffer RLS + 50× DTT`、`DNase I`、`10× DNase I Buffer` 及预混用无酶水置冰上；另取 1 管 `RNase-free Water` 放室温留作洗脱。

### B. 液氮研磨取样
3. **低温研磨**：从 `-80°C` 冰箱取出冷冻组织，在液氮中迅速研磨成细粉，尽量缩短时间防止解冻。
4. **定量转管**：取约 `50–100 mg` 细粉（`1.5 mL` 离心管尖端 `1/3` 左右）转入液氮预冷的 `1.5 mL` RNase-free 离心管中，立即放回液氮暂存；多余粉末可另装 `1.5 mL` 管备用。

### C. PPS + PA-2 去多糖/多酚预处理（关键！RNA 降解风险最高）
5. **Buffer PPS 悬浮与离心**：每管加入 `500 µL Buffer PPS`，立即高速涡旋混匀或用移液枪反复吹打至无明显沉淀，置冰上；全部完成后 `12,000 rpm, 4°C` 离心 `5 min`。
   - *实战提示*：单人操作速度较慢时，可提前在预冷好的 `1.5 mL` 管中分装好 `500 µL Buffer PPS` 放冰上，研磨后逐管加粉并立刻涡旋放冰上。
6. **Buffer PA-2 除杂与离心**：小心转移上清至新 `1.5 mL` 离心管，加入上清液体积 `1/10` 的 `Buffer PA-2`，振荡混匀 `10 次`（约 `15 s`）；`12,000 rpm, 4°C` 离心 `5 min`。

### D. RLS + DTT 裂解
7. **转移上清并充分裂解**：将上清小心转入新的 `2.0 mL` RNase-free 离心管（**避免吸到沉淀**），加入 `500 µL` 现配 `Buffer RLS + 50× DTT Solution` 工作液，立即高速涡旋混匀或吹打至无明显沉淀。
   - *实战提示*：`50× DTT Solution` 为氧化保护剂。做到本步骤后 RNA 已受到保护，后续操作无需再争分夺秒或全程置冰。

### E. 加乙醇并上柱结合
8. **加乙醇并打散沉淀**：向裂解液中加入 `1/2` 体积的无水乙醇，吹打/涡旋混匀；若出现明显粘稠物或沉淀，务必反复吹打彻底打散（否则会堵塞 Plant RNA Mini Column，降低收量与纯度）。
9. **上柱结合**：将混合液及打散后的沉淀全部转入 Plant RNA Mini Column，室温 `12,000 rpm` 离心 `2 min`，弃滤液。
   - *实战提示*：混合液总体积通常大于柱容量（`700 µL`），先加 `700 µL` 离心弃滤液，再加剩余液体二次离心；后续室温离心使用桌面小型离心机即可。

### F. 洗涤（RWA / RWB）
10. **Buffer RWA 洗涤**：向吸附柱加入 `600 µL Buffer RWA`，室温 `12,000 rpm` 离心 `1 min`，弃滤液。
11. **Buffer RWB 第一次洗涤**：确认已加乙醇后，向吸附柱加入 `750 µL Buffer RWB`（建议按 `500 + 250 µL` 分次加入，避免超过柱最大体积 `700 µL`），室温 `12,000 rpm` 离心 `1 min`，弃滤液。

### G. DNase I 柱上去除 gDNA
12. **柱上酶解消化**：将 `50 µL` 配好的 `DNase I` 反应液准确滴加至吸附柱**膜中央**，室温静置 `15 min`。
13. **Buffer RWB 终止冲洗**：向膜中央加入 `350 µL Buffer RWB`，室温 `12,000 rpm` 离心 `1 min`，弃滤液。
14. **Buffer RWB 第二次洗涤**：向吸附柱加入 `750 µL Buffer RWB`（按 `500 + 250 µL` 分次加入），室温 `12,000 rpm` 离心 `1 min`，弃滤液。

### H. 除醇与洗脱
15. **换管甩干除醇**：将吸附柱安置于**新的 `2.0 mL` 收集管**上，室温 `12,000 rpm` 离心 `2 min`，彻底去除残留乙醇（换新管有利于提高 RNA 纯度）。
16. **室温无酶水静置洗脱**：将吸附柱安置于新的 RNase-free 离心管上，在膜中央加入 `50 µL`（若需提高浓度可改为 `30 µL`）**室温** `RNase-free Water`，室温静置 `5 min`。
    - *实战提示*：趁这 `5 min` 静置时间开机校准 NanoDrop，选择“核酸检测 → RNA”模式，用无酶水调零后再测一次无酶水确认校准准确。
17. **离心收集与二次洗脱（可选）**：室温 `12,000 rpm` 离心 `2 min` 收集 RNA；若实测浓度偏低，可将第一次洗脱液吸出重新滴加回膜中央，室温再孵育 `5 min` 后离心一次。立即进入下一步 [All-in-One 反转录](/01-rna-qpcr/all-in-one-reverse-transcription) 或置 **`-80°C` 保存（安全停顿点）**。

<BenchSteps
  protocol-id="01-1-complex-tissue-rna"
  title="复杂植物组织总 RNA 提取分步执行"
  :steps="[
    { id: 'prep-1', stage: 'A. 工作区与个人准备', title: '防护与预冷离心机', detail: '穿戴实验服、口罩与手套并清洁台面；提前预冷高速冷冻离心机至 4°C，确认 Buffer RWB 已加无水乙醇。' },
    { id: 'prep-2', stage: 'A. 工作区与个人准备', title: '试剂冰上与常温分放', detail: '现配 Buffer RLS + 50× DTT、DNase I、10× Buffer 及预混用无酶水置冰上；单取 1 管无酶水置室温用于洗脱。' },
    { id: 'grind-1', stage: 'B. 液氮研磨取样', title: '液氮快磨并转移 50-100 mg', detail: '-80°C 取组织液氮研磨成细粉防解冻，取 1.5 mL 离心管尖端 1/3 量转入预冷无酶管并放回液氮暂存。' },
    { id: 'pre-1', stage: 'C. PPS + PA-2 去多糖/多酚预处理', title: '加入 Buffer PPS 并高速离心', detail: '每管加 500 µL Buffer PPS 立即涡旋或吹打至无沉淀；12,000 rpm, 4°C 离心 5 min。', timerSeconds: 300, timerLabel: '4°C 离心 5 min', tip: '单人操作可先分装 PPS 放冰上，研磨后逐管加粉并立即涡旋。' },
    { id: 'pre-2', stage: 'C. PPS + PA-2 去多糖/多酚预处理', title: '加入 1/10 体积 Buffer PA-2 并离心', detail: '转上清至新 1.5 mL 管，加 1/10 体积 Buffer PA-2 振荡 10 次（约 15 s），12,000 rpm, 4°C 离心 5 min。', timerSeconds: 300, timerLabel: '4°C 离心 5 min' },
    { id: 'lysis-1', stage: 'D. RLS + DTT 裂解', title: '加入 RLS + DTT 工作液裂解', detail: '小心转上清至新 2.0 mL 无酶管（勿吸沉淀），加 500 µL Buffer RLS + 50× DTT 工作液，高速涡旋或吹打至充分裂解。', tip: 'DTT 为氧化保护剂，完成此步后 RNA 已受保护，无需再冰上争分夺秒。' },
    { id: 'bind-1', stage: 'E. 加乙醇并上柱结合', title: '加 1/2 体积无水乙醇并打散沉淀', detail: '加 1/2 体积无水乙醇混匀；如见粘稠物或沉淀务必反复吹打打散防堵柱。' },
    { id: 'bind-2', stage: 'E. 加乙醇并上柱结合', title: '上柱离心结合', detail: '全部转入 Plant RNA Mini Column（超过 700 µL 分批加），室温 12,000 rpm 离心 2 min，弃滤液。', timerSeconds: 120, timerLabel: '室温离心 2 min', tip: '后续室温离心均可用桌面小型离心机。' },
    { id: 'wash-1', stage: 'F. 洗涤（RWA / RWB）', title: 'Buffer RWA 洗涤', detail: '加 600 µL Buffer RWA，室温 12,000 rpm 离心 1 min，弃滤液。', timerSeconds: 60, timerLabel: '室温离心 1 min' },
    { id: 'wash-2', stage: 'F. 洗涤（RWA / RWB）', title: 'Buffer RWB 第一次洗涤', detail: '加 750 µL Buffer RWB（按 500 + 250 µL 分次加），室温 12,000 rpm 离心 1 min，弃滤液。', timerSeconds: 60, timerLabel: '室温离心 1 min' },
    { id: 'dnase-1', stage: 'G. DNase I 柱上去除 gDNA', title: '膜中央滴加 DNase I 室温消化', detail: '膜中央准确滴加 50 µL DNase I 反应液，室温静置 15 min。', timerSeconds: 900, timerLabel: '室温消化 15 min' },
    { id: 'dnase-2', stage: 'G. DNase I 柱上去除 gDNA', title: '350 µL Buffer RWB 冲洗', detail: '膜中央加 350 µL Buffer RWB，室温 12,000 rpm 离心 1 min，弃滤液。', timerSeconds: 60, timerLabel: '室温离心 1 min' },
    { id: 'dnase-3', stage: 'G. DNase I 柱上去除 gDNA', title: '750 µL Buffer RWB 二次洗涤', detail: '加 750 µL Buffer RWB（按 500 + 250 µL 分次加），室温 12,000 rpm 离心 1 min，弃滤液。', timerSeconds: 60, timerLabel: '室温离心 1 min' },
    { id: 'elute-1', stage: 'H. 除醇与洗脱', title: '换新收集管甩干除醇', detail: '换新 2.0 mL 收集管，室温 12,000 rpm 离心 2 min 去除残留乙醇。', timerSeconds: 120, timerLabel: '空柱甩干 2 min' },
    { id: 'elute-2', stage: 'H. 除醇与洗脱', title: '室温无酶水静置孵育', detail: '换新无酶管，膜中央加 50 µL（或 30 µL）室温 RNase-free Water，室温静置 5 min。', timerSeconds: 300, timerLabel: '洗脱静置 5 min', tip: '趁此 5 min 开机校准 NanoDrop（RNA 模式），用无酶水调零并回测空白。' },
    { id: 'elute-3', stage: 'H. 除醇与洗脱', title: '离心洗脱并低温保存', detail: '室温 12,000 rpm 离心 2 min 收集 RNA；浓度偏低可将洗脱液回滴膜中央再孵育 5 min 离心一次。检测后 -80°C 保存。', timerSeconds: 120, timerLabel: '洗脱离心 2 min', safeStop: true }
  ]"
/>

## 6. 预期结果与质控标准

- **NanoDrop 定量与纯度（每样必测并记录）**：
  - 浓度：`ng/µL`（根据下游反转录上样需求记录）。
  - `A260/A280`：**`1.9–2.1`**（提示无明显蛋白或苯酚污染）。
  - `A260/A230`：**`≥ 1.8`**（最理想 **`2.0–2.2`**；提示多糖、多酚及胍盐残留低）。
- **完整性评估（按需选做）**：琼脂糖凝胶电泳可见 `25S` 与 `18S` rRNA 条带清晰锐利，无明显拖尾（smear）。

## 7. 常见踩坑与 Troubleshooting

| 现象 | 可能原因 | 排查与解决方案 |
| :--- | :--- | :--- |
| 上柱离心时柱子堵塞、液体无法甩净 | 多糖/多酚沉淀未打散，或起始组织量过大（远超 100 mg） | 减少取样量至 `50–100 mg`；加无水乙醇后用移液枪反复吹打彻底打散粘稠沉淀再上柱 |
| `A260/A230` 明显低于 `1.8` | 盐离子/多糖残留，或未换新收集管导致乙醇污染 | 确认 `Buffer RWB` 已足量加乙醇；务必按步骤 15 更换**新的 `2.0 mL` 收集管**空转甩干 2 min |
| RNA 洗脱浓度偏低 | 使用了冰上低温无酶水洗脱，或起始组织量过少 | 洗脱前单独取无酶水回温至室温；洗脱体积减至 `30 µL`，或将首轮洗脱液回滴膜中央二次孵育 `5 min` 再离心 |
| 条带拖尾或 RNA 降解 | 研磨/PPS/PA-2 阶段解冻或操作过慢，或耗材受 RNase 污染 | 液氮研磨全程防解冻；单人操作先分装冰上 PPS 逐管处理；更换新开封 RNase-free 耗材 |

## 8. 版本更新日志（Changelog）

- `2026-12-24` (`v1.0.0`)：基于课题组复杂植物组织实测流程脱敏整理拆解上线；预埋 `<MasterMixCalc />` 与分阶段 `<BenchSteps />` 组件接口。

---

下一步：[01-2 gDNA 去除与 cDNA 第一链合成（All-in-One 反转录）](/01-rna-qpcr/all-in-one-reverse-transcription)
