# MIZAN 竞争格局分析：与 99.26% 空壳项目的正面对比

> 数据源：SidraStart 官方 API 实测（`/api/project/`）· 抓取日期 2026-12-15 · 生成脚本 `gen_report.py`

## 0. 一句话结论

**与 MIZAN 定位强同构（资金流 + 机制 + 跨境贸易）的项目共 6 个，其中已上线 0 个——全部为未上线的 DRAFT 阶段占位项目，无代币、无现金出资、零关注，多数募集期已过期或一年多未更新。生态里不存在 MIZAN 的在位竞争者；同时也不存在「我们不是第一个想到」这类反对理由——同赛道的空壳方案有十几个，说明这条需求被反复验证过，但**没有一个把它做成过**。**

## 1. 口径（先把数字钉死）

| 口径 | 数量 | 含义 |
|---|---|---|
| 已发布项目总数 | 11,625 | 平台上 published 的全部条目 |
| 已上线（is_launched=true） | 86 | 已发代币，官方 DEX 页脚口径 |
| **未上线（占位/空壳）** | **11,539** | 占比 **99.26%** |

**"99.3% 是空壳"成立。** 空壳的判定不靠推测，用四组硬指标：

| 指标 | 空壳中的比例 | 说明 |
|---|---|---|
| 无代币（token=null） | 181/181 (100%) | 未发币 = 未进入运营状态 |
| 现金出资 = 0 | 181/181 (100%) | 没有任何真金白银投入 |
| likes = 0 | 181/181 (100%) | 无人关注 |
| 成员数 = 0 | 104/181 (57%) | 连团队都没建齐 |
| 岗位数 ≤ 15（模板默认） | 143/181 (79%) | 里程碑/岗位表是模板填的 |
| budget 恰为 10000 | 140/181 (77%) | 默认值没改 |
| 募集期已过期 | 94/181 (51%) | 官方已停止受理出资 |


**活跃度**：未上线项目最后更新距今中位数 **347 天**；超过 180 天没动的 119 个（65%），超过 365 天的 84 个 —— 这些已经不是"进行中"，是"留在那里的壳"。

> 样本：本次抓取覆盖竞争相关分类池 184 个项目（未上线 181 / 已上线 3）。

## 2. 竞争池：官方分类体系逐格清点

MIZAN 可能被撞车的项目只可能落在这些官方分类里。已完整覆盖的核心池：

| 官方分类 | 池内项目数 | 说明 |
|---|---|---|
| Verification | 1 | 验证类几乎空白 |
| Warehouse Management | 1 | 只有 Global SidraWare Network 一个 |
| **Cross-Border Payments** | **2** | **跨境支付整池只有 2 个项目** |
| Online Payments | 2 | 在线支付同样只有 2 个 |
| Remittance | 3 | 汇款 3 个 |
| Trade & Export | 4 | 进出口贸易 4 个 |
| Transparency | 4 | 透明化 4 个 |
| Digital Payments | 6 | 数字支付 6 个 |
| Insurance | 11 | 保险 11 个 |
| Smart Contracts | 12 | 智能合约 12 个 |
| Legal | 12 | 法律 12 个 |
| Trade | 17 | 贸易 17 个 |
| Global Trade | 23 | 全球贸易 23 个 |
| Supply Chain | 24 | 供应链 24 个 |
| Logistics | 124 | 物流 124 个 |

**更关键的一条证据：官方分类体系里根本不存在"托管结算"这个赛道。** 对以下分类名请求官方 API，均返回 `VALIDATION_ERROR: Select a valid choice`——它们不是空池子，而是**根本没被建立过这个分类**：

> `Escrow`、`Settlement`、`Arbitration`、`Trade Finance`、`Notarization`、`Provenance`、`Trust`、`Documentation`、`KYC`、`Money Transfer`、`Escrow Services`、`ImportExport`、`Cross-Border Trade`

也就是说：**在一个 11,625 个项目的生态里，「托管 / 结算 / 仲裁 / 存证 / 贸易融资」这些 MIZAN 的核心词，连一个官方分类标签都没有建。** 这不是竞争激烈，这是**赛道定义权都还没被谁拿走**。

> 口径提示：以上说的是 `categories`（分类筛选参数）。`tags` 是另一套自由标签，其中确实出现过 `Cross‑border Trade`、`ImportExport` 等词——所以准确表述是「官方**分类**体系未建立这些标签」，而不是「生态里没人用这些词」。

## 3. T1 强同构项目逐个核实

筛选口径：同时命中「资金流/托管」+「合约/存证/争议机制」+「跨境贸易/供应链场景」三组条件。

| 项目 | 状态 | 地区 | 成员 | SDA出资 | 募集期至 | 最后更新 | 覆盖 MIZAN UVP |
|---|---|---|---|---|---|---|---|
| HKM EX Global | 空壳 | Global | 0 | 0.000000 | 2027-03-29 | 15d | U2,U3,U4,U6 |
| International Digital Trade Coin (IDTC) | 空壳 | Nigeria | 0 | 5.000000 | 2027-02-21 | 308d | U2,U3,U4 |
| ALMASI‑Compliant Asset & Vehicle Management Platform | 空壳 | Indonesia | 9 | 3694.864 | 2027-02-18 | 54d | U2,U3 |
| Online Halal Cross‑Border Payment Platform | 空壳 | Nigeria | 0 | 0.000000 | 2027-02-05 | 66d | U2,U3 |
| E&T Global Procurement Service | 空壳 | Nigeria | 0 | 10.00000 | 2026-03-10 | 398d | U2,U4 |
| Smart Import & Export Through AI Technology | 空壳 | Nigeria | 0 | 0.000000 | 2027-04-11 | 1d | U2 |

**6 个 T1，0 个已上线。** 逐个说清它们各自缺什么：

- **HKM EX Global** —— 做的是**去中心化伊斯兰合规交易所**，非托管、费用透明——占了「合规交易所」话术位，但它不做跨境贸易结算，也不做第三方存证与仲裁。15 天前还在更新。
- **International Digital Trade Coin (IDTC)** —— 做**贸易代币**，方向与我们正相反（我们是效用限定、项目方不承诺价值也不做市；持币人仍可在 SidraDex 自由转让）；已被 AAOIFI 点名投机 Gharar。308 天没动。
- **ALMASI‑Compliant Asset & Vehicle Management Platform** —— 做**清真资产/车辆 P2P 融资**，机制是 peer-to-peer loan，已被 AAOIFI 判定「预定期回报即 Riba」——与我们的非托管结算机制不同层。
- **Online Halal Cross‑Border Payment Platform** —— 做**合规跨境汇款**，12 个岗位全是空壳（成员 0、出资 0），与伊斯兰银行 API 合作，本质是资金通道而非贸易结算基础设施。
- **E&T Global Procurement Service** —— 做**采购市场 + 供应商验证**，不含资金托管；**募集期 2026-03-10 已过期**，398 天没动，事实上已死。
- **Smart Import & Export Through AI Technology** —— **机制层面最接近的一个**——唯一宣称 *escrow-based payments* + AI 文档验证 + 许可链联邦的项目，但它的 escrow 是**托管型**，且官方 AAOIFI 审计已把它点名（持资生息即 Riba、fixed markup 类保证回报）。3 天前刚发布（2026-12-12），募集期到 2027-04-11，是需要持续盯的。

## 4. 与最接近者逐条对拆

| 维度 | Smart Import & Export Through AI（最接近者） | MIZAN |
|---|---|---|
| 资金处理 | **托管 escrow**（automate escrow-based payments） | **非托管**，资金在参与方与合约间直接流转 |
| 链 | permissioned blockchain federation（许可链联邦） | 公开链 + 合约开源可验 |
| 第三方验证 | AI 自动验证文件，无独立验证机构 | 第三方机构出具报告 + 哈希上链 + **买家重算哈希并查链上登记** |
| 争议 | 无 | dispute / arbitrate / timeoutRefund 链上留痕，具名仲裁 |
| 费用 | escrow fee 未定义，官方 AAOIFI 审计已点名 | 按服务计价的绝对金额（0.001–0.003 ether），与货值、时长无关 |
| 场景 | 非洲 SME 进口出口单一场景，AI 撮合 | 跨品类中立底座，3C 只是首个模板 |
| PII | 贸易与个人数据上云，被 GSO 点名 | PII 不上链，仅存不可篡改哈希 |

**它的 AAOIFI 审计已经替我们把雷点标出来了**：

> "The escrow must be structured as a fee-based service (e.g., wakalah or istijarah) without earning interest on the deposited amounts." —— 托管 escrow 持资生息即 Riba

> "Risk of non-compliant profit generation if the platform charges a **fixed markup** that resembles a guaranteed return on the transaction value." —— 按货值加成的"固定费"会被认定类保证回报

**MIZAN 的固定费恰好在这两条的反面**：`MizanFee.sol` 是**按服务名计价的名义固定额**（InspectionOnChain / BatchMint / PriorityListing / DisputeArbitration / SettlementChannel，0.001–0.003 ether），`require(msg.value == fee)` 强制精确支付——不与货值比例挂钩、不随占款时长增长。这是可验证的机制差异，不是话术差异。

> ⚠️ **但口径要改**：提案里光写 "fixed fee" 不够。对外表述应统一为 **"per-service flat nominal fee, independent of transaction value and holding duration"**，避免被读成按货值加成的 fixed markup。

## 5. 已上线的 86 个：定位为借鉴，不是竞争

老王的口径成立。它们已发币、有实际出资与团队，且**没有任何一个同时占据 MIZAN 的六条 UVP**。其中值得抄的是**方法论**，不是赛道：

| 项目 | 可借鉴点 | 借鉴方式 |
|---|---|---|
| SIDRA SECURE (SSET) | 证明"在线交易需要可信交付"是真需求；同时它的托管 + 浮动收费被 AAOIFI 点名（Riba/Gharar） | **反面教材**——用来反衬 MIZAN 的非托管 + 名义固定费 |
| Sidra Gem World (SGWA) | 单一品类做深验证基础设施的定位写法 | 已用作 MIZAN 定位改写的样板 |
| Xentra（已上线，47 成员/25.5 万 SDA） | 供应链 + 链上追踪的完整闭环写法 | 借鉴其闭环叙述结构 |
| Digital Banking Initiative | Shariah 措辞、AAOIFI 自查的组织方式 | 借鉴审查流程，不借鉴业务 |
| REGs Global / DIIGE 等交易所 | 合规筛选引擎的对外说明 | 借鉴话术，不借鉴赛道（它们是交易场所） |

> 注：本次竞争池抓取命中已上线项目 3 个；完整 86 个清单与逐项核实见 `SidraStart_官方API_86已上线生态清单.csv` 与 `MIZAN理念匹配与差异化分析.md`。

## 6. 对我们的实际影响（四条）

**① 不存在在位竞争者，但也别把"唯一"说成壁垒。** 生态里同构空壳有 6 个、广义相关空壳数十个，说明需求被反复验证；真正的差别在于**没有人把它做成过**。先发优势 = 时间差 + 组合完整度，不是技术壁垒。

**② 最大的风险从"被撞车"变成"被当成又一个 escrow"。** Smart Import & Export 和 HKM EX Global 已经占了"跨境贸易 escrow"和"伊斯兰合规交易所"的话术位。我们的护城河必须落在**非托管 + 名义固定费 + 第三方验证哈希上链 + 争议链上裁决**这个组合上，并且每一条都要有链上可验证据。

**③ 有一处口径必须改。** 提案里 "fixed fee" 的表述要升级为 "per-service flat nominal fee, independent of transaction value and holding duration"，并把 `MizanFee.sol` 的按服务计价 + 精确支付作为该表述的代码证据。这正是最接近者被 AAOIFI 点名的雷区，不能含糊。

**④ 提报时的分类选择现在是可决策的。** 因为官方没有 Escrow / Settlement / Trade Finance 分类，MIZAN 只能从现有分类里选。这意味着**分类选择直接决定我们在 11,625 个项目里的可见度和评审方的对比视角**：

| 候选分类 | 池内项目 | 适配度 |
|---|---|---|
| Trade & Export | 4 | 最贴题——池最小，同框的都是直接可比项目，对比最干净 |
| Smart Contracts | 12 | 技术属性强，能把合约开源可验的差异摆到台面上 |
| Supply Chain | 24 | 贴合 3C 首发场景，但池内多为仓储/物流应用层项目 |
| Global Trade | 23 | 体量大、含多个贸易代币项目，容易被归到"又一个贸易代币" |

建议：**主分类走 Trade & Export + Smart Contracts，把 Global Trade 作为次要标签**，理由是前者同框项目最少、对比噪音最低，后者会把 IDTC 这种"贸易代币"拉进同一比较组，平白让评审拿我们跟他们比货币而不是比结算机制。

## 7. 证据边界

- ✅ **铁证**：11,625 / 86 / 11,539 三个数字来自官方 API `count` 字段实测；各官方分类的池内项目数来自 `?categories=<name>` 的 `count` 字段实测；「分类不存在」的结论来自官方 API 返回的 `VALIDATION_ERROR: Select a valid choice`；T1 项目的成员数、出资、likes、募集期、最后更新时间、代币状态均来自官方 API 字段；AAOIFI/GSO/SMIIC 审计原文来自项目详情接口。
- ⚠️ **样本覆盖**：竞争相关分类池已完整覆盖；`Finance`(1,689) / `E-commerce`(3,214) / `Technology`(9,658) / `Fintech`(436) / `Blockchain`(499) / `Islamic Finance`(588) 六个大池为抽样覆盖。这六池内的项目以钱包、交易所、支付网关、教育、农业为主，机制上不涉及跨境贸易结算存证，撞车概率极低但非零。
- ❌ **已推翻的假设**：`stage` 字段曾被当作空壳判据，实测已上线项目（Sidra Insurance / Xentra）同样为 `DRAFT`，该字段不可用，已改用 `expires_at` + `updated_at` + 完成度四指标。
- ❌ **未证实**："没有竞争者"仅对当前公开快照成立，不排除有人正在准备提报；T1 分档基于关键词规则 + 官方页 Description/UVP 原文核实，关键词可能有漏网（尤其是英文表述过于简略的项目）。

## 8. 随本文档归档的数据文件

| 文件 | 内容 |
|---|---|
| `docs/data/SidraStart-86-launched-projects.csv` | 86 个已上线项目全字段 |
| `docs/data/SidraStart-competition-matrix.csv` | 竞争分档矩阵（T1/T2/T3 + UVP 覆盖） |
| `docs/data/SidraStart-categories-full.json` | 官方分类全谱（有效分类池内数量 + 不存在的分类清单） |

> 本文档由 `F:/WorkBuddy/sidra-ecosystem-scan/gen_report.py` 自动生成，筛查脚本同目录可复跑。
> 原始抓取缓存与项目详情（含 AAOIFI/GSO/SMIIC 审计原文）留在 `F:/WorkBuddy/sidra-ecosystem-scan/`。

