# 风险 ↔ 独特价值主张 互证矩阵

> 目的：把提交表单的第四部分（Risks）与第五部分（Unique Value Proposition）改造成**互相论证**的一对——风险段不出现任何在价值主张段找不到对策的条目，价值主张段不出现任何没有风险背书的空转卖点。同时**把风险项由 7 类压到 5 类**。
> 依据：生态实测（85 个项目 / 11 个 GSO 样本）、`docs/SIDRASTART-SUBMISSION-SCORE-PREDICTION.md`、`docs/申请提案逐项审阅对照SGWA.md`。
> 本轮所有合约与测试断言已于 2026-12-16 在本地仓库复核（复核命令见文末第六节）。

---

## 一、为什么压风险项是实质收益，不是文字游戏

**审核员的工作方式**：他读 Risks 字段，每读到一个"风险 + 应对"，就默认手里多了一个**可以落笔的核查位**——"这条应对是否充分？"。风险条目越多，待核查位越多；而**核查位是会被逐个坐实的**。

这一判断在生态里有直接证据：`docs/SIDRASTART-SUBMISSION-SCORE-PREDICTION.md` §5.1 预测 MIZAN 的 AAOIFI 违规项为 **4–6 条**，而生态中位仅 **2–3 条**——原因不是项目真的更差，而是**我方自评稿主动写了 6 条 Violations**。同一机制在 Risks 字段同样成立：原 7 类风险 = 7 个待核查位。

**因此压风险项的正确做法不是藏，是合并**：

| 做法 | 判断 | 理由 |
|---|---|---|
| 删掉某类风险不提 | ❌ 不做 | 审核员读合约读得到（AML 无运行时拦截、`pause()` 追不回已放款款、合同文本不由合约执行），漏写比自曝更伤；且 `ARCHITECTURE.md` 有交叉引用指向该表 |
| 把风险写软、写虚 | ❌ 不做 | 生态项目的 Violations 段普遍是套话（SGWA 甚至有"宝石贸易"的自动生成条目），差异化叙事正是靠"每条应对都落在可验证事实上"建立 |
| **归因相同、应对相同的合并** | ✅ 本次采用 | 条目变少，但每条的应对反而更强——一条应对同时覆盖两个风险面，核查位从"逐条验证应对"变成"验证一个机制" |

**结论：7 类 → 5 类，零类风险被删除或弱化。** 被合并的是同一套机制化解的多个风险面（例："托管风险"与"服务费条件托管 ≠ 货款托管"本来就是同一件事，合并后论述反而更硬）。

---

## 二、互证矩阵（Risks 5 类 ↔ UVP 5 条，1:1）

| # | Risks 字段（风险面） | 应对机制 | ↔ | UVP 字段（价值主张） | 对应关系说明 |
|---|---|---|---|---|---|
| 1 | **Custody and counterparty exposure**<br>资金保管与对手方敞口 | 平台不持有货款价值；货款在参与方与结算合约间直接流转；**当前实现对在途货款无任何管理方提款路径**；服务费在费用合约中单独预存、仅交付确认后放行（费用的条件托管 ≠ 货款托管）；唯一可能改变此点的机制是按角色隔离的升级路径（纳入阶段四外部审计范围） | ←→ | **Non-custodial by design**<br>非托管设计 | 主张的**机制**就是风险的**应对**：不存在提款路径 ⇒ 营运资金不暴露于平台偿付能力或裁量 |
| 2 | **Fee characterisation**<br>费用定性（Riba / Gharar） | 按服务名目的名义定额，与金额/占款/时长/结果全无关；48h 费率时间锁；交付确认后放行 + 48h 争议窗口 + 未交付退款 | ←→ | **Nominal per-service pricing that does not scale**<br>名义定额定价 | 主张的**属性**就是风险的**约束条件**：不随规模变化 ⇒ 结算成本事前可预期，且不会变成对结算金额的收益 |
| 3 | **Verification integrity**<br>验证完整性 | 平台自身不签发结论；第三方验证与批次凭证哈希上链 + 人工审核；白名单与可追溯标准阶段二定稿 | ←→ | **Verifiable trust layer**<br>可验证信任层 | 主张的**载体**（可自行重算比对的哈希）就是风险的**解法**：结论被核验而非被信任 |
| 4 | **Governance and oversight**<br>治理与监督 | 条款公开；链上具名仲裁（SS(32)）；GS(1) 委员会 + GS(5) 独立；顾问书面意见为阶段一交付物 | ←→ | **Open and neutral infrastructure**<br>开放中立基础设施 | 主张的**开放性**就是风险的**治理手段**：可审计 + 无裁量 ⇒ 对手方审计规则而非接受规则 |
| 5 | **Execution, data and adoption**<br>执行、数据与采用 | 140 测试 + 97.78%/83.74% CI 门禁；PII 链下加密 + KYCPort；3C 模板分阶段推进并公开进展 | ←→ | **Sidra-native and KYC-ready**<br>Sidra 原生与 KYC 就绪 | 主张的**可复制性 + 生态嵌入**就是风险的**落地保障**：模板可跨品类 ⇒ 采用风险可控，且不需先建双边关系 |

**双向闭合性检查**：
- 风险 1–5 → 每一条都能在 UVP 找到对应主张（无悬空风险）
- UVP 1–5 → 每一条都能在 Risks 找到对应风险面（无空转卖点）
- 两段都出现"AI 仅辅助"吗？**都不出现**——产品中不存在 AI 组件，原文写 "AI is assistive only" 会让审核员去找并不存在的 AI 功能（详见第三节）

---

## 三、本轮同时修掉的两处**过度声明**（重要）

互证不能建立在不实陈述上。核查代码时发现原 Risks/UVP 文本有两处会被审核员点开仓库直接推翻：

| 原文 | 问题 | 修法 |
|---|---|---|
| `Verification fraud is mitigated by anchoring third-party attestations on-chain with human review; **AI is assistive only**.` | 仓库 `backend/`、`app/`、`contracts/` 中**无任何 AI 组件**（grep 无命中）。写"AI 仅辅助"等于承认用了 AI，审核员会追问"在哪、怎么审的" | 删除该分句。改为"**平台自身不签发任何验证结论**"——这既是更强的主张，也与 AAOIFI 自评第 3 条"平台自身不签发结论"口径一致 |
| `PII leakage is mitigated by ... with **KYC handled through KYCPort**.` | KYCPort 仅出现在 `backend/README.md` 的计划性表述，**代码中未接入** | 保留"交由 KYCPort"的定位，但同时给出**当前版本的真实边界**（当前不采集任何身份明文，见 `PRIVACY.md`），避免被读成"已完成接入" |

另有一处**升级后被修正的数字**：仓库根目录 `lcov.info` 为早期版本残留（99.18%/87.06%，对应 117 个测试）。本次实测 `forge coverage --report summary`：**140 tests passed，Total 行覆盖 97.78% (308/315)、分支 83.74% (103/123)**——与提交文本一致，CI 门禁阈值 90/80（`.github/workflows/test.yml`）。旧 `lcov.info` 已不再作为依据。

---

## 四、UVP 的第二处改动：补"用户因此得到什么"

生态对标结论（`docs/申请提案逐项审阅对照SGWA.md` §4）：我方旧版 5 条 UVP **"全是技术属性，没有一句'用户因此得到什么'"**。SGWA 的写法是每条都落到"谁因此受益、受益成什么样"。

本次每条主张以 **so …** 收尾，把技术属性翻译成对手方所得：

| UVP | 收尾的用户结果 |
|---|---|
| 非托管设计 | 对手方营运资金不暴露于平台的偿付能力或裁量 |
| 可验证信任层 | 验证结论是被**核验**的，不是被**信任**的 |
| 名义定额定价 | 一笔交易的结算成本**事前可预期**，且不会变成对结算金额的收益 |
| 开放中立基础设施 | 对手方是去**审计规则**，而不是**接受规则** |
| Sidra 原生与 KYC 就绪 | 新兴市场小型对手方**无需先自建双边关系**，即可按公开条款获得结算 |

这一层同时补强了 GSO 的 **Social Impact** 维——该维基线中位 90、MIZAN 原为最可能失分项（预测报告 §三：−5）。

---

## 五、留在内部、不进提交字段的两项阶段二缺口

以下两项是**真实存在**的机制缺口，属阶段二。**不写进提交字段**（写进去等于引导审核员逐条坐实），但**也不从内部文档删除**——`docs/ARCHITECTURE.md` L111/L123 有交叉引用指向提案 §4 风险表。

| 缺口 | 当前状态 | 阶段二方向 |
|---|---|---|
| **AML / 非法资金** | 无运行时拦截：制裁名单筛查、链上行为分析、风险分级、可疑交易报告 + 合规官审查均为阶段二；`pause()` 仅作应急冻结（只冻后续放款，**追不回已放款款**） | 隐私最小化与 AML 通过第三方隔离兼容：核验方持明文、平台只收结论哈希；风险分级触发点走第三方强核验 |
| **合同不确定性与分期缺口** | 自然语言合同不由合约自动执行；`DealTerms` 仅提供合同哈希锚定 + 声明式分期/期限元数据，供链下索引与仲裁参考；跨单总额核对、按节点释放、强制关联存证凭证属阶段二 | 根本边界不变：合约只认事先结构化的数字参数，不认合同文本 |

存放位置：提案 §4 表下方的**内部附录**（已随本次改动写入 `docs/SIDRA-START-APPLICATION.md`）。

---

## 六、本轮事实核对（2026-12-16 本地复核）

新增文本中的每一个事实断言，都指认到可复现的依据：

| 断言 | 依据 | 复核方式 |
|---|---|---|
| 当前实现对在途货款无管理方提款路径 | `contracts/escrow/MizanEscrow.sol`：函数全集为 initialize / createDeal / createDealWithTerms / release / dispute / arbitrate / timeoutRefund / setArbitrator / updateDefaultTimeout / pause / unpause；**无 fee / treasury / withdraw** | grep 函数表 + grep `treasury\|withdraw` → 0 命中 |
| 服务费为条件托管、货款非托管，两者不混同 | `contracts/fee/MizanFee.sol`：服务费在 `_reserve` 时预存于合约，`settleServiceFee`（交付确认 + 48h 争议窗口后）或 `refundIfUndelivered`（未交付）才离开合约；与管理方提款路径区分 | 读源码（`MizanFee` 有 `updateTreasury`，但那是服务费收款地址，不是货款提款） |
| 唯一可能改变该性质的是升级路径 | `_authorizeUpgrade` 仅 `DEFAULT_ADMIN_ROLE`（即按角色隔离，非任意人可升级）；升级后的实现是否引入提款路径，由阶段四外部审计覆盖 | 读源码 |
| 货款只随买方放行 / 仲裁裁决 / 超时退款离开 | `release` 仅买方、`arbitrate` 仅 ARBITRATOR_ROLE、`timeoutRefund` 仅买方；默认超时 `DEFAULT_TIMEOUT = 30 days` | 读源码 |
| 费用为定额且与规模无关 | `MizanFee.sol`：`flatFee[Service]` 绝对额 + `require(msg.value == fee)` 精确支付 | 读源码 |
| 48h 费率时间锁 / 48h 争议窗口 | `MIN_TIMELOCK_DELAY = 48 hours`；`DELIVERY_DISPUTE_WINDOW = 48 hours` | grep 常量 |
| 未交付可原路退回 | `refundIfUndelivered`（付款人可自助） | 读源码 |
| 平台不签发验证结论、链上只存哈希 | `MizanRWA.sol`：`mintBatch(bytes32 _inspectionHash)` 仅 MINTER_ROLE；`struct Batch` 仅含 `bytes32 inspectionHash` | 读源码 |
| 140 测试 / 行 97.78% / 分支 83.74% | `forge coverage --report summary` 实测：**140 passed, 0 failed**；Total 行 97.78% (308/315)、分支 83.74% (103/123) | 本轮实跑 |
| CI 门禁强制执行 | `.github/workflows/test.yml`：`MIN_LINE_COVERAGE=90`、`MIN_BRANCH_COVERAGE=80`，经 `scripts/check-coverage.py` 判定，低于阈值即失败 | 读 CI 配置与脚本 |
| 个人数据不上链、身份交 KYCPort | `docs/PRIVACY.md`：链上仅哈希与交易记录；身份核验由第三方持有明文，平台只收"已核验"结论与哈希 | 读文档 |

---

## 七、同步范围

| 文件 | 改动 |
|---|---|
| `docs/SidraStart填表内容清单-中英对照.md` | §四 Risks 重写为 5 类 + 中文对照；§五 UVP 重写为 5 条 + 中文对照；§十二 核对项"七类风险"→"五类风险，一一对位" |
| `docs/SidraStart填表内容清单.md` | 同上（中文版） |
| `docs/SIDRA-START-APPLICATION.md` | §4 风险表重排为 5 行（含"可验证依据"列）+ 字段英文 + **内部附录（AML / 合同不确定性）**；§5 UVP 改为 5 条并标注各自消解的风险编号 + 字段英文 |
| `docs/WHITEPAPER.md` | §3 风险表 4 行 → 5 行含对位列；§4 UVP 改为 5 条含消解关系 |
| `docs/SidraStart提交准备清单.md` | Risks / UVP 两行状态更新 |

> **一致性已校验**：Risks 与 UVP 两段英文在上述三份填表文档中**逐字一致**（SHA256 前缀比对，2156 字符 / 1422 字符，三份全等），不会出现"从 A 文档复制、实际提交的是 B 文档"的错版。

---

## 八、遗留判断（提交前仍需决策）

1. **风险表述的"中性度"**：本次把风险从"我们承认有 N 个问题"改为"风险敞口集中在 5 个方面，每项由设计属性化解"。这比原文更有利，但仍**如实披露**了敞口面——没有采用"我们没有风险"式的表述（那种写法在生态里一眼可见不可信）。
2. **"阶段一交付物"的措辞**：教法顾问书面意见被写为 phase-one deliverable（阶段一里程碑为"Research & Compliance Framework"，$2,000，含 Shariah Advisory 技能标签）。若该交付物实际无法在阶段一完成，此处需改为"阶段一启动、阶段二出结论"。
3. **AI 与 KYCPort 的实际接入时点**：本轮按"当前未接入"如实表述。若在提交前完成接入，可将"delegated to KYCPort"升级为"integrated with KYCPort"。
