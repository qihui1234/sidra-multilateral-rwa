# SidraStart 申请——逐项填表内容清单（中英对照版）
# SidraStart Application — Item-by-Item Fill-in Content Checklist (Bilingual)

> **内部工作文档，不推送公开仓库。/ Internal working document — do NOT push to the public repository.**
> 用法：打开 SidraStart 申请表单，从第一部分第一项开始，照本清单顺序往下填。标「可直接抄 / Copy as-is」的英文段落可整段复制进输入框，底下的中文对照只供你理解，不要一起贴进去。
> Usage: Open the SidraStart application form and fill in top-to-bottom following this checklist. English blocks marked "Copy as-is" can be pasted directly; the Chinese translation underneath is for your understanding only — do NOT paste it into the form.
> 依据 / Sources: `sidrastart.com/about` 官方要求 + 真实上线项目页 ForestLand（FLND）字段结构 + 我方提案 `docs/SIDRA-START-APPLICATION.md` 定稿。

---

## 〇、五个硬性门槛 → 分别靠哪些字段满足
## 0. The Five Hard Eligibility Requirements → Which Fields Satisfy Each

先说清一件事：**五个门槛不是表单里的五个输入框**，它们是审核条件，分散在表单各字段里。
First, one clarification: **the five requirements are not five input boxes** — they are review criteria spread across different form fields.

| 官方门槛 / Official requirement | 表单里靠什么满足 / Satisfied by | 当前能不能填 / Can fill now? |
|---|---|---|
| **1. Sharia Compliant**（须经 Shariah board 验证 / must be verified by the Sharia board） | 第九部分 AAOIFI 自评板块 + 平台后续 board 审核 / Section 9 AAOIFI self-assessment + platform board review | ✅ 自评成稿已备 / draft ready |
| **2. Minimum 2000 SDA**（截止日前凑够 / 2000 SDA before deadline） | 表单无输入框——出资人用 KYC 钱包出资，平台后台自动统计 / no input field — contributors pay via KYC wallets, platform counts automatically | ⏳ 上线后招募 / post-launch |
| **3. Team from 5+ Countries** | 第八部分 `Regional Representatives (5 countries)` 一行 + 认领人国籍 / Section 8 row + members' nationalities | ⚠️ 结构可填、国籍待招 / structure ready |
| **4. Complete Team Structure**（关键岗位全填满 / all key positions filled） | 第八部分 14 类岗位全填满 / Section 8, all 14 roles filled | ⚠️ 结构可填、filled 待招 / structure ready |
| **5. Digital Verification**（纯数字、公开仓库可验 / digital-only, verifiable in public repo） | 第二/三/五/六部分数字口径 + 第十部分仓库链接 / Sections 2/3/5/6 digital positioning + Section 10 repo link | ✅ 全部成稿已备 / all drafts ready |

> 一句话 / In short: **门槛 1、5 现在就能全填；门槛 2、3、4 的"结构"现在能填，"实名"要等人到位。** 下面按表单顺序逐项给内容。
> Requirements 1 and 5 can be filled now; for 2/3/4 the structure can be filled now, real names must wait until recruitment.

---

## 一、Project Name / 项目名称

**填什么 / What to fill:** 项目主标题（一个输入框）/ project title (one input box)

**填这段（可直接抄）/ Copy as-is:**
```
MIZAN — On-Chain Trade Settlement & Trust Verification Infrastructure
```
**中文对照 / Translation:** MIZAN — 链上贸易结算与信任验证数字基础设施

> 不要用"多边互易 B2B 撮合平台"——"撮合/B2B"会被读成实物贸易中介，卡门槛 5。
> Do not use "multilateral B2B exchange" — "exchange/B2B" reads as a physical trade intermediary and fails requirement 5.

---

## 二、Description / 项目描述　【满足门槛 5 / Requirement 5】

**填什么 / What to fill:** 一段项目介绍正文（FLND 是一整段散文）/ one paragraph of project overview (prose, as on FLND)

**填这段（可直接抄）/ Copy as-is:**
```
MIZAN is a fully digital, on-chain settlement and trust-verification infrastructure built on Sidra Chain. It provides three verifiable digital services to network participants:

1. On-chain settlement channel — a smart-contract escrow that locks and releases value directly between counterparties and contracts. The platform never holds, custodies, or touches funds.
2. Trust attestation registry — third-party verification attestations and batch credentials are anchored on-chain as immutable hashes, while personal data remains encrypted off-chain.
3. Transparent service layer — published nominal fees charged per named service (verification anchoring, batch credential issuance, priority listing, dispute-resolution records, settlement-channel access), independent of transaction value, occupied amount, holding duration and settlement outcome; tariffs referenced to documented service costs.

The first verification template targets 3C products (computers, communication and consumer electronics) and everyday practical goods — a replicable model for any category, not a limitation of the platform.

Who it serves: the first users are small and medium-sized trading counterparties in emerging markets — exporters, importers and distributors who currently cannot obtain trust-verified, Shariah-consistent trade settlement without a bilateral relationship of their own. Custody by intermediaries, non-verifiable certificates and opaque fees are what keep them outside formal Shariah-compliant trade finance; MIZAN's non-custodial channel, hash-anchored attestations and published nominal tariffs remove those three barriers at a cost that does not scale with trade value. Every avoided intermediary layer is working capital returned to the trader, and every on-chain dispute record reduces the cost of the unresolved disputes that currently strand small counterparties' funds. The five-country regional team structure reflects where this first user base is.

Engineering status (publicly verifiable in the open repository): the settlement, fee and attestation contracts are implemented with a UUPS upgradeable proxy pattern, role-based permissions, reentrancy guards and emergency pause; the main flow createDeal -> payFee -> release runs end to end. 140 unit tests pass with 97.78% line and 83.74% branch coverage, enforced as a CI gate that fails below threshold. The accompanying web application is a five-language PWA (including Arabic RTL) with EIP-6963 wallet discovery and a read-only mode; the backend provides same-origin Express APIs with address, amount and transaction-hash validation, idempotency, pagination, bearer write-token authentication and rate limiting. An external security audit is scheduled in phase 4.

The platform is infrastructure only: counterparties handle the underlying goods themselves. All deliverables are digital assets — smart contracts, APIs, and on-chain records — publicly verifiable in the open-source repository and on the Sidra Chain explorer.

Budget: total project budget is USD 22,500 across 5 phases over 8 months, funded milestone-by-milestone through the platform; no separate external equity round is contemplated.
```

**中文对照 / Translation:**
> MIZAN 是建在 Sidra Chain 上的纯数字化链上结算与信任验证基础设施，向网络参与方提供三项可验证的数字服务：①链上结算通道——智能合约托管，价值直接在参与方与合约之间锁定和释放，平台从不持有、保管或经手资金；②信任存证登记——第三方验证结果与批次凭证以不可篡改哈希上链，个人数据链下加密；③透明服务层——验证锚定、凭证签发、优先展示、争议裁决记录、结算通道接入均按服务名目明码标价的名义定额，与交易金额、占款金额、锁定时长、成交结果均无关，费率参照服务成本基准。首个验证模板面向 3C 产品（计算机、通信与消费电子）与日常实用好物——这是可复制到任意品类的模式，不是平台经营范围的限制。
>
> **服务对象（Who it serves）**：首批用户是新兴市场的中小型贸易参与方——出口商、进口商与分销商。他们在没有自有双边关系的前提下，无法获得可信且符合教法原则的贸易结算。正是中介机构代为托管、无法独立核验的凭证、以及不透明的收费这三件事，把他们挡在正规教法兼容贸易融资之外；MIZAN 的非托管通道、哈希锚定存证与公开的名义定额费率，以不随货值增长的成本移除了这三道障碍。每省掉一层中介层，就等于把营运资金还给贸易商；每一条链上争议记录，都在降低那些目前让中小参与方资金悬置的未决争议成本。五国区域代表岗位结构，正是对应该首批用户所在的地域分布。
>
> **工程状态（公开仓库可验）**：结算、费用与存证三类合约采用 UUPS 可升级代理模式、基于角色的权限、重入保护与紧急暂停；主流程 `createDeal → payFee → release` 端到端跑通。140 个单元测试全部通过，行覆盖 97.78%、分支覆盖 83.74%，并作为 CI 门禁强制执行——低于阈值即失败。配套 Web 应用为五语言 PWA（含阿拉伯语 RTL），支持 EIP-6963 钱包发现与只读模式；后端提供同源 Express API，具备地址、金额与交易哈希校验、幂等、分页、Bearer 写入令牌鉴权与限流。外部安全审计安排在阶段 4。
>
> 平台仅提供基础设施，底层商品由参与方自行交割；全部交付物均为数字资产——智能合约、API、链上记录——可在公开代码库与 Sidra Chain 区块浏览器验证。
>
> **预算（Budget）**：项目总预算为 22,500 美元，分 5 个阶段、共 8 个月，通过平台按里程碑分段出资；不考虑单独的外部股权融资轮。

**关键口径 / Key positioning:** 三项数字服务一字不动；3C 场景句必须有；结尾用 "infrastructure only" 收；`Who it serves` 段补 Social Impact 维度，`Engineering status` 段补 Technological Feasibility 维度，`Budget` 末句防平台模板数字失真。
Keep the three services verbatim; keep the 3C sentence; close with "infrastructure only." The "Who it serves" paragraph covers the Social Impact dimension, "Engineering status" covers Technological Feasibility, and the Budget sentence guards against inflated platform template figures.

---

## 三、Problem / 要解决的问题　【满足门槛 5 / Requirement 5】

**填什么 / What to fill:** 一段问题陈述正文 / one paragraph of problem statement

**填这段（可直接抄）/ Copy as-is:**
```
Cross-border trade participants lack a neutral, verifiable settlement and trust layer:
- Funds are custodied by intermediaries — slow, costly, and exposed to counterparty risk.
- Verification claims are not independently verifiable — certificates and attestations are siloed, forgeable, or inaccessible to the counterparty.
- Fee structures are opaque — percentage-of-value or time-based charges create ambiguity and may conflict with Islamic finance principles (Riba, Gharar).
- No neutral record of dispute resolution — when parties disagree, there is no immutable, auditable trail.

These gaps are not specific to any product category: they are properties of cross-border physical trade itself, wherever a counterparty cannot rely on the seller's own assurance and there is no third party both parties trust to hold value and record what was verified. Categories with fast turnover and thin margins — from 3C components to agricultural produce and minerals — expose the gap sooner, because a verification cycle that outlasts the price cycle makes the trade uneconomic. MIZAN addresses them with a non-custodial settlement contract, an on-chain attestation registry, fixed published fees, and an auditable dispute record — all open-source and verifiable.
```

**中文对照 / Translation:**
> 跨境贸易参与方缺少中立、可验证的结算与信任层：资金被中介托管（慢、贵、有对手方风险）；验证声明无法独立核验（凭证孤岛、易伪造、对手方拿不到）；收费结构不透明（按价值百分比或按时收费带来模糊地带，可能触碰伊斯兰金融原则 Riba/Gharar）；争议裁决没有中立记录（双方分歧时没有不可篡改、可审计的轨迹）。这些缺口并不专属于某一个品类：它们是跨境实物贸易本身的属性——只要交易对手无法依赖卖方自己的保证，且不存在一个双方都信任、既能持有价值又能记录“验过什么”的第三方，缺口就存在。周转快、利润薄的品类（从 3C 元件到农产品、矿产）会更早暴露这个问题，因为一旦验证周期长于价格周期，这笔交易就不经济了。MIZAN 用非托管结算合约、链上存证登记、按服务名目明码标价的名义定额、可审计争议记录来解决——全部开源可验。

---

## 四、Risks / 风险　【满足门槛 5 / Requirement 5】

**填什么 / What to fill:** 一段风险与应对正文（FLND 是散文段落，不是表格）/ one prose paragraph on risks & mitigations (not a table, as on FLND)

> **本版结构性改动（与上一版不同）**：风险项由 **7 类压到 5 类**，且每一类与第五节 UVP 的五条主张**严格一一对位**——第 1 类风险由 UVP 第 1 条主张消解，第 2 类由第 2 条，以此类推。审核员通读两段时会看到同一套五件事，风险段不出现任何在价值主张段找不到对策的条目。
>
> **为什么压到 5 类**：每多一个风险条目，就多给审核员一个"这条没闭环"的落笔位。合并的依据是**同一套机制同时化解多个风险**，而不是把风险藏起来——五类风险全部保留，只是把归因相同、应对相同的合并（例如"托管风险"与"服务费条件托管不是货款托管"本来就是一件事，合并后反而更硬）。**没有任何一类风险被删除或弱化。**
> **为什么敢合并**：每一类的应对全部落在**可验证的事实**上（合约里没有提款函数、费率是 `require(msg.value == fee)` 的定额、48h 时间锁、140 测试 + CI 门禁），不是承诺或口号。审核员点开仓库就能核对。

**填这段（可直接抄）/ Copy as-is:**
```
MIZAN concentrates its exposure in five areas, and each is addressed by a property of the design rather than by a control layered on top of one. Custody and counterparty exposure: the platform holds no deal value — deal value moves directly between counterparties and the settlement contract — and the current implementation exposes no administrative withdrawal path for escrowed value, which leaves only on buyer instruction, on an arbitration ruling recorded on-chain, or on a timeout refund to the buyer; service fees are a separate matter — they are reserved in the fee contract and released only against confirmed delivery, which is conditional custody of a fee and not custody of deal value; the one mechanism that could alter this is the role-gated upgrade path, which is within the scope of the phase-four external audit. Fee characterisation: every charge is a flat nominal amount per named service, invariant to transaction value, occupied amount, holding duration and settlement outcome; fee changes pass a 48-hour timelock, and a fee is released only after a named role confirms delivery, with a 48-hour dispute window and a refund if undelivered. Verification integrity: the platform issues no verification conclusion of its own — third-party attestations and batch credentials are anchored on-chain as immutable hashes under human review, with the provider whitelist and traceability standard defined for phase two. Governance and oversight: settlement and attestation terms are public, disputes are arbitrated on-chain by a named arbitrator under AAOIFI SS(32), and Shariah supervision proceeds through a supervisory board constituted under AAOIFI GS(1) with independence under GS(5), the advisor's written opinion being a phase-one deliverable. Execution, data and adoption: the contracts are reference implementations covered by 140 passing unit tests at 97.78% line and 83.74% branch coverage enforced as a failing CI gate, personal data stays off-chain and encrypted with identity delegated to KYCPort; and adoption is staged through the 3C products and everyday practical goods template with digital progress published at each phase. Any ROI, breakeven-point or funding-requirement figures shown in platform-generated investor reports are template values and are not project commitments; the binding budget is the 5-phase milestone budget of USD 22,500 stated in the project description.
```

**中文对照 / Translation:**
> 作为纯数字化的结算与信任基础设施，MIZAN 的风险敞口集中在五个方面，每一项都由**设计属性本身**化解，而不是靠外挂一层控制措施。
>
> **① 资金保管与对手方敞口**：平台不持有货款价值——货款直接在参与方与结算合约之间流转；当前实现对在途货款**不存在任何管理方提款路径**，货款只能因三种事由离开合约：买方主动放行、链上留痕的仲裁裁决、或超时后退回买方；服务费是另一回事——在费用合约中单独预存、仅在交付确认后放行，属费用的条件托管而非货款托管；唯一可能改变这一点的机制是按角色隔离的升级路径，已纳入阶段四外部审计范围。
> **② 费用定性**：每一笔收费都是按服务名目的名义定额，与交易金额、占款金额、锁定时长、成交结果全部无关；费率变更须经 48 小时时间锁；费用须由具名角色确认交付后才放行，并设 48 小时争议窗口，未交付原路退回。
> **③ 验证完整性**：平台自身不签发任何验证结论——第三方验证结果与批次凭证以不可篡改哈希上链并辅以人工审核；验证机构白名单与可追溯标准已在阶段二定稿。
> **④ 治理与监督**：结算与存证条款公开，争议由具名仲裁员在链上裁决（AAOIFI SS(32)）；教法监督按 AAOIFI GS(1) 设立监督委员会、按 GS(5) 保持独立，顾问书面意见为阶段一交付物。
> **⑤ 执行、数据与采用**：合约是参考实现，由 140 个通过的单元测试覆盖，行覆盖 97.78%、分支 83.74%，并作为 CI 门禁强制执行；个人数据链下加密不上链，身份核验交由 KYCPort；采用按 3C 产品与日常实用好物模板分阶段推进，每阶段公开数字化进展。
>
> **末句（模板数字口径声明）**：平台自动生成的投资者报告中出现的 ROI、盈亏平衡点、融资额等任何数字，都是模板值，不构成项目承诺；有约束力的是项目描述中写明的 5 阶段里程碑预算 22,500 美元。

---

## 五、Unique Value Proposition / 独特价值主张　【满足门槛 5 / Requirement 5】

**填什么 / What to fill:** 一段价值主张正文 / one paragraph of value proposition

> **本版结构性改动（与上一版不同）**：五条主张与第四节的五类风险**严格一一对位**——每条主张开头即点明它消解的是第四节哪一类风险。审核员读风险段时已经在心里列了五个待答问题，读到价值主张段时五个问题被逐条关闭。反向也成立：价值主张里每一条都有对应风险项，不存在"只有卖点没有风险背书"的空转主张。
>
> **新增的"用户因此得到什么"**：上一版五条全是技术属性，没有一句说用户得到什么。审核方要看的是项目方懂不懂用户收益，所以每条主张都以"so …"收尾（具体为 so / so the / so a，不统一用 so that）。

**填这段（可直接抄）/ Copy as-is:**
```
MIZAN's five design properties are each the answer to one of the five risk areas a cross-border trade settlement genuinely has. Non-custodial by design — the platform holds no deal value and the current contract implementation offers no administrative path to withdraw escrowed funds, so the counterparty's working capital is never exposed to the platform's solvency or discretion. Verifiable trust layer — third-party attestations and batch credentials are anchored on-chain as immutable hashes that any counterparty can recompute and check, so a verification claim is checked rather than trusted. Nominal per-service pricing that does not scale with value, amount, duration or outcome, released only against confirmed delivery with a refund if undelivered, so the cost of settling a trade is predictable before it starts and cannot become a return on the amount being settled. Open and neutral infrastructure — no inventory, no competition with its users, all contracts and APIs open-source with a role-gated upgrade path and a public on-chain dispute record, so a counterparty can audit the rules instead of accepting them. Sidra-native and KYC-ready, built on Sidra Chain with KYCPort identity integration and a replicable verification template that scales across product categories, so a small counterparty in an emerging market can obtain trade settlement on documented terms without first building a bilateral relationship of its own.
```

**中文对照 / Translation:**
> MIZAN 的五项设计属性，正好一一回应跨境贸易结算真正存在的五类风险。
>
> **① 非托管设计**——平台不持有货款价值，当前合约实现不存在任何管理方提款路径，因此对手方的营运资金不会暴露在平台的偿付能力或裁量之下。
> **② 可验证信任层**——第三方验证结果与批次凭证以不可篡改哈希上链，任何对手方都能自行重算比对，因此验证结论是被"核验"的，不是被"信任"的。
> **③ 按服务名目的名义定额定价**——不随金额、占款、时长或成交结果变化，须交付确认后才放行、未交付原路退回，因此一笔交易的结算成本在开始前就可预期，也不会变成对结算金额的收益。
> **④ 开放中立的基础设施**——无库存、不与用户竞争，合约与 API 全部开源，升级路径按角色隔离，争议记录公开上链，因此对手方是去"审计规则"，而不是"接受规则"。
> **⑤ Sidra 原生与 KYC 就绪**——基于 Sidra Chain 构建并接入 KYCPort 身份层，验证模板可复制到不同品类，因此新兴市场的小型对手方无需先自建双边关系，即可按公开条款获得贸易结算。

> 备选 / Alternative: 若表单允许列表，可拆五条 / if the form allows a list, split into five: Non-custodial by design / Verifiable trust layer / Nominal per-service pricing that does not scale / Open & neutral infrastructure / Sidra-native & KYC-ready.

---

## 六、Milestones / 里程碑　【满足门槛 5 / Requirement 5】

**填什么 / What to fill:** 5 个阶段，每阶段四个输入框：**标题 / 预算 / 描述 / 周期（X months）**，另加 3 个技能标签（照 FLND 格式）/ 5 phases, each with four fields: title / budget / description / duration (X months), plus 3 skill tags (FLND format).

### 阶段 1 / Phase 1
- **标题 / Title:** `Research & Compliance Framework`
- **预算 / Budget:** `$2,000`
- **周期 / Duration:** `2 months`
- **描述（可直接抄）/ Description — Copy as-is:**
```
Conduct regulatory research, prepare the Shariah compliance framework and system architecture, and initialize the public repository.
```
- **中文对照 / Translation:** 开展监管研究，编制教法合规框架与系统架构，初始化公开代码库。
- **技能标签 / Skill tags:** `Regulatory Research` · `Shariah Advisory` · `Documentation`（监管研究 · 教法顾问 · 文档）

### 阶段 2 / Phase 2
- **标题 / Title:** `MVP Digital Infrastructure`
- **预算 / Budget:** `$7,000`
- **周期 / Duration:** `2 months`
- **描述（可直接抄）/ Description — Copy as-is:**
```
Build the escrow, fee and RWA attestation contracts on testnet, together with the API, unit tests, deployment scripts and CI pipeline.
```
- **中文对照 / Translation:** 在测试网构建托管、收费与 RWA 存证合约，以及 API、单元测试、部署脚本与 CI 流水线。
- **技能标签 / Skill tags:** `Smart Contracts` · `API Design` · `CI/CD`（智能合约 · API 设计 · CI/CD）

### 阶段 3 / Phase 3
- **标题 / Title:** `Pilot Launch & Verification Testing`
- **预算 / Budget:** `$4,500`
- **周期 / Duration:** `1.5 months`
- **描述（可直接抄）/ Description — Copy as-is:**
```
Run a pilot using the 3C products and everyday practical goods verification template, anchor sample attestations on-chain, and publish a pilot report.
```
- **中文对照 / Translation:** 用 3C 产品与日常实用好物验证模板开展试点，将样本验证结果上链锚定，发布试点报告。
- **技能标签 / Skill tags:** `Verification Workflow` · `Community Building` · `Data Analysis`（验证流程 · 社区建设 · 数据分析）

### 阶段 4 / Phase 4
- **标题 / Title:** `Infrastructure Expansion & Security`
- **预算 / Budget:** `$5,000`
- **周期 / Duration:** `1.5 months`
- **描述（可直接抄）/ Description — Copy as-is:**
```
Complete an external security audit, add monitoring scripts, and enforce coverage gates in CI.
```
- **中文对照 / Translation:** 完成外部安全审计，增加监控脚本，在 CI 中强制覆盖率门禁。
- **技能标签 / Skill tags:** `Security Audit` · `Monitoring` · `Quality Assurance`（安全审计 · 监控 · 质量保证）

### 阶段 5 / Phase 5
- **标题 / Title:** `Production Readiness & Community Outreach`
- **预算 / Budget:** `$4,000`
- **周期 / Duration:** `1 month`
- **描述（可直接抄）/ Description — Copy as-is:**
```
Deliver a production-ready release, prepare mainnet migration, and publish community documentation.
```
- **中文对照 / Translation:** 交付生产就绪版本，准备主网迁移，发布社区文档。
- **技能标签 / Skill tags:** `Documentation` · `Outreach` · `Project Management`（文档 · 推广 · 项目管理）

**Total Budget (5 phases) / 总预算（5 阶段）：** `$22,500`

> 预算三处必须一致：本清单 / `docs/MILESTONES.md` / `docs/MIZAN单位经济测算.xlsx`。
> Budget must match in three places: this checklist / MILESTONES.md / the workbook.

---

## 六之后、七之前：代币口径防呆 / Token-position guardrail

> ⚠️ **填表时凡涉及代币，一律用下面这句，不要写"不可交易 / non-tradable / not a trading instrument"。** 平台官方 `/about` 写明代币"可在 SidraDex 交易、长期投资、潜在价值升值"；写"不可交易"会被审核员当成放弃平台核心权益或一句当场可被证伪的话。决议见 `docs/TOKEN-TRADABILITY-POSITION.md`。
>
> **EN (若表单有代币用途/性质字段，贴这句 / paste if a token field exists):**
> ```
> The MIZAN token is utility-limited — service-fee credits, eligibility for named delivery-confirmation and arbitration roles, and batch-credential anchoring. The project makes no promise of return, principal protection or appreciation, acts as no market maker, seeds no liquidity pool and endorses no price. Tokens are freely transferable on SidraDex; holders decide for themselves whether to sell.
> ```
> **中文对照 / Translation:** MIZAN 代币为效用限定型——用于服务费抵扣、具名交付确认与仲裁角色的履约资格、批次凭证锚定。项目方不承诺回报、保本或升值，不主动做市、不设流动性池、不为价格背书。代币可在 SidraDex 自由转让，是否卖出由持币人自行决定。
>
> **16.5% 出资人份额的定性**（若被追问 / if asked):SDA Contributors 的 16.5% 是服务费抵扣与履约资格对应的份额，不是分红权。/ The 16.5% SDA Contributor pool represents service-fee credits and eligibility, not a dividend right.

---

## 七、Team — 四分法　【固定值，照抄 / Fixed values, copy as-is】

**填什么 / What to fill:** 四个池的百分比，官方固定 / four pool percentages, fixed by the platform

```
Sidra Holding        16.5%
SDA Contributors     16.5%
Cash Contributors    33%
Team Contributors    34%
```
**中文对照 / Translation:** Sidra Holding 16.5% · SDA 出资人 16.5% · 现金出资人 33% · 团队 34%

---

## 八、Team Roles / 团队岗位　【满足门槛 3、4 / Requirements 3 & 4】

**填什么 / What to fill:** 每个岗位四个字段——**岗位名 / 人数 filled / share% / 3 个技能标签**。共 14 类岗位、18 人，share 合计 100%。
Each role has four fields — role name / number filled / share% / 3 skill tags. 14 role categories, 18 people, total share 100%.

> ⚠️ **现在能填的是岗位结构**（名称、人数、share、技能标签）。**filled 状态与认领人姓名国籍**要等上线后招募到位才能改成 `Full`——表单若强制填人，先按规划岗填结构，别编人名。
> Fill the structure now; filled status and real names wait for recruitment. If the form forces names, fill structure only — do not invent names.

| 岗位名（英文，填这个）/ Role name (English) | 人数 / No. | share | 技能标签（英文）/ Skill tags (English) |
|---|---|---|---|
| `CEO` | 1 | 8.0% | `Strategy Planning` · `Leadership` · `Business Development`（战略规划 · 领导力 · 商务拓展） |
| `CTO` | 1 | 7.0% | `Blockchain Architecture` · `Smart Contracts` · `Security`（区块链架构 · 智能合约 · 安全） |
| `Shariah Advisor` | 1 | 6.0% | `Islamic Finance` · `AAOIFI Standards` · `Compliance Review`（伊斯兰金融 · AAOIFI 标准 · 合规审查） |
| `Smart Contract Engineer` | 1 | 7.0% | `Solidity` · `Foundry` · `UUPS Proxies` |
| `Backend / API Engineer` | 1 | 6.0% | `Node.js` · `API Design` · `Databases`（API 设计 · 数据库） |
| `Frontend / PWA Engineer` | 1 | 6.0% | `React` · `TypeScript` · `wagmi/viem` |
| `Verification & Compliance Officer` | 1 | 6.0% | `Verification Workflow` · `KYC/AML` · `Documentation`（验证流程 · KYC/AML · 文档） |
| `Security Auditor` | 1 | 5.0% | `Auditing` · `Vulnerability Analysis` · `Monitoring`（审计 · 漏洞分析 · 监控） |
| `Legal Advisor` | 1 | 5.0% | `Contract Drafting` · `Dispute Resolution` · `Jurisdictional Compliance`（合同起草 · 争议裁决 · 法域合规） |
| `Community Manager` | 1 | 5.0% | `Community Engagement` · `Multilingual Communication` · `Content Creation`（社区运营 · 多语种沟通 · 内容创作） |
| `Marketing Lead` | 1 | 5.0% | `Content` · `SEO` · `Digital Marketing`（内容 · SEO · 数字营销） |
| `Regional Representatives (5 countries)` ←**门槛 3 / Req. 3** | 5 | 25.0%（每人 each 5.0%） | `Regional Networks` · `Resource Coordination` · `Multilingual Communication`（区域网络 · 资源方对接 · 多语种沟通） |
| `Data Analyst` | 1 | 4.0% | `On-chain Analytics` · `Data Visualization`（链上分析 · 数据可视化） |
| `Support Specialist` | 1 | 5.0% | `Customer Support` · `Issue Resolution`（客服 · 问题处理） |

**合计校验 / Share check:** 8+7+6+7+6+6+6+5+5+5+5+25+4+5 = **100%**

> 门槛 3（5 国）靠 `Regional Representatives (5 countries)` 这一行的 5 个名额体现。招募时 5 个名额必须来自 5 个不同国家并完成 KYCPort 实名。
> Requirement 3 is met by the 5 slots in that one row. At recruitment, the 5 must come from 5 different countries and complete KYCPort verification.

---

## 九、AAOIFI Standards Compliance / 教法合规自评　【满足门槛 1 / Requirement 1】

**填什么 / What to fill:** 四个子板块 / four sub-sections

### Overall Assessment / 总体评估（可直接抄 / Copy as-is）
```
MIZAN demonstrates significant potential for Shariah compliance, subject to review by a qualified Shariah board. Positioned as a nominal-per-service-fee, non-custodial digital settlement and trust-verification infrastructure, its core mechanisms — no custody of funds, flat fees per named service, no scaling with value/duration/outcome, and on-chain verifiability — align in direction with AAOIFI principles of interest-freedom, transparency and fairness. Fee payment is reserved on-chain and released only after a named role confirms delivery (48h dispute window; refund if undelivered); service-fee escrow is not deal-value custody. Final determination rests with the platform's Shariah board.
```
**中文对照 / Translation:** MIZAN 展现出符合教法的显著潜力（significant potential），最终须经合格 Shariah board 审核。其定位为固定收费、非托管的数字结算与信任验证基础设施，核心机制——不碰钱、固定费、不随金额或时间增长、链上可验——在方向上与 AAOIFI 无息、透明、公平原则一致。最终结论由平台 Shariah board 出具。

### Violations & Reasoning / 潜在违规点与理由（可直接抄，三条 / Copy as-is, three items）
```
1. Contractual uncertainty (Gharar) and interest-based fee characterisation. Reasoning: unclear settlement or attestation terms, or fees that scale with the amount or duration of funds held, create ambiguity and may constitute Gharar and Riba. Mitigation (implemented): on-chain contract terms are public, services are enumerated with published prices, dispute resolutions are recorded on-chain through named arbitration, and the contract implements a flat fee per named service (flatFee + require(msg.value == fee)) independent of amount, duration and outcome, referenced to documented service costs. Reference: AAOIFI SS(31) Controls on Gharar in Financial Transactions; AAOIFI SS(32) Arbitration.

2. Absence of dedicated Shariah supervision. Reasoning: without an independent supervisory board, ongoing compliance review is limited. Mitigation (scheme issued, engagement in progress, written opinion pending): establish a Shariah Supervisory Board per AAOIFI GS(1) Sharia Supervisory Board - Appointment, Composition and Report, and maintain its independence per GS(5) Independence of Sharia Supervisory Board.

3. Absence of an admission standard for third-party verification providers. Reasoning: without a whitelist and traceability, unverifiable attestations or non-compliant assets could enter the registry. Mitigation (architecture defined, provider onboarding scheduled for phase two): a whitelist of verification providers, with attestation and batch-credential hashes anchored on-chain, publicly verifiable end to end; the platform does not issue verification conclusions itself. Reference: AAOIFI SS(35) Zakah; AAOIFI GS(1).
```
**中文对照 / Translation:** ①合同不确定性（Gharar）与费用按金额/时长加成的利息定性风险——结算/存证条款不清、或费用随占款金额与占用时长增长，均可能构成 Gharar 与 Riba；**机制状态：已落地**。应对：链上合约条款公开、服务明码标价、争议裁决以具名仲裁留痕；合约实现按服务名目计价的名义定额（`flatFee` + `require(msg.value == fee)`），与金额、占款时长、成交结果均无关，费率参照已记录的服务与运营成本。→ AAOIFI SS(31)、SS(32)。②教法监督缺位——无独立监督委员会则持续合规审查受限；**机制状态：已立项，方案与对接材料已出，书面意见待出**；应对：按 GS(1) 设 Shariah Supervisory Board，按 GS(5) 保持其独立性。③验证来源可信度与合规筛选缺位——若无白名单与可追溯性，不可核验的存证或不合规资产可能进入登记；**机制状态：架构已设计，机构接入在阶段二**；应对：第三方验证机构白名单 + 存证与批次凭证哈希上链、端到端公开可验，平台自身不签发结论。→ AAOIFI SS(35)、GS(1)。

### Recommendations / 建议（可直接抄 / Copy as-is）
```
- Document the nominal per-service fee structure (not scaling with value, amount, duration or outcome) in contract comments and public materials as auditable evidence.
- Establish a Shariah supervisory committee and obtain written opinions on the fee structure and token mechanism.
- Keep dispute-resolution proceedings on-chain to avoid arbitrary discretion.
```
**中文对照 / Translation:** 将"不随金额×时间增长"的固定费结构写入合约注释与对外文档，形成可审计证据；设立 Shariah 监督委员会，就费用结构与代币机制出具书面意见；争议裁决流程链上留痕，避免任意裁量。

### Enhancement Suggestions / 改进建议（可直接抄 / Copy as-is）
```
- Set a Zakat reserve policy before any distributable profit arises (currently no profit distribution, so no applicable amount). Reference: AAOIFI SS(35) Zakah.
- Publish quarterly compliance reports and treasury expenditure summaries.
- Introduce a whitelist of third-party verification providers and a hash-attestation standard.
- Configure data residency by jurisdiction and publish the privacy policy.
```

### ⚠️ 平台模板数字口径声明（必须填进英文字段 / Must be added to the English form fields）

**Description 字段末尾追加 / Append to Description:**
```
Total project budget is USD 22,500 across 5 phases over 8 months, funded milestone-by-milestone through the platform; no separate external equity round is contemplated.
```

**Risks 字段末尾追加 / Append to Risks:**
```
Any ROI, breakeven-point or funding-requirement figures shown in platform-generated investor reports are template values and are not project commitments; the binding budget is the 5-phase milestone budget above.
```

> **为什么必须加 / Why**：生态实测 SGWA 项目页自动生成了 `Funding Required: $5 million`，而它公示预算是 $9,500（相差 500 倍）；Poverty 项目填 `$500,000` 对应 $10,000 预算（相差 50 倍）。MIZAN 真实预算 $22,500，同一模板大概率被填成 $500,000 或 $5 million，出资人会同时看到两个矛盾的数字。
>
> **语气红线 / Tone limit**：写 "template values, not project commitments"，**不要写"平台填错了"**。
**中文对照 / Translation:** 在产生可分配利润前设立 Zakat 预留政策（当前无利润分配，暂无适用金额）；发布季度合规报告与金库支出摘要；引入第三方验证机构白名单与哈希存证标准；数据驻留按法域配置并公开隐私策略。

**语气红线 / Wording red lines:** 必须是 `significant potential ... subject to review`，不能写"完全符合"；不要出现 Murabaha；不承诺分红或升值。
Use "significant potential ... subject to review," never "fully compliant"; no Murabaha; no dividend or appreciation promises.

---

## 十、Reports / 补充信息　【满足门槛 5 / Requirement 5】

**公开仓库链接 / Public repo link（可直接抄 / Copy as-is）:**
```
https://github.com/qihui1234/sidra-multilateral-rwa
```

**标签 / Tags（5 个，可直接抄 / Copy as-is）:**
```
On-Chain Settlement · Trust Verification · Digital Infrastructure · Islamic Finance · B2B Services
```
**中文对照 / Translation:** 链上结算 · 信任验证 · 数字基础设施 · 伊斯兰金融 · B2B 服务

> 不要填实物/库存/物流类标签。FLND 的 Investor Report Analysis、GSO Standards Compliance 两块是平台生成的，我们不用填——测算表留作底稿。
> Do not use physical/inventory/logistics tags. FLND's Investor Report Analysis and GSO Standards Compliance are platform-generated — we do not fill them; the unit-economics workbook is our backup material.

---

## 十一、门槛 2 / 3 / 4 的实名部分（上线后招募到位再填）
## 11. Real-name Parts of Requirements 2 / 3 / 4 (fill after recruitment)

| 门槛 / Requirement | 要填什么 / What to fill | 现在状态 / Status now |
|---|---|---|
| **2. 2000 SDA** | 出资人用完成 KYCPort 实名、绑定钱包的账号出资；平台后台统计总额，表单无单独输入框 / contributors pay via KYC-verified wallets; platform counts automatically, no separate input field | ⏳ 待招募出资人 / awaiting contributors |
| **3. 5 国团队 / 5 countries** | 5 名 Regional Representatives 的姓名、国籍、KYC 钱包地址 / names, nationalities, KYC wallet addresses of 5 reps | ⏳ 待招募认领 / awaiting recruitment |
| **4. 岗位填满 / all roles filled** | 14 类岗位共 18 人的认领人，filled 状态从 0/N 改成 `Full`；share 按实际认领调整 / 18 people across 14 roles, change filled to `Full`, adjust shares | ⏳ 待招募认领 / awaiting recruitment |

**提交申请本身需要 / To submit the application itself:** 一个完成 KYCPort 实名、绑定钱包的 owner 账号，由 owner 提交 application / an owner account with KYCPort verification and bound wallet submits the application.

---

## 十二、提交台本：现场逐项核对，核对一项勾一项
## 12. Submission Runbook — verify and tick each item on site

> **打勾的纪律 / Ticking discipline**：勾 = "提交现场已逐字核对无误"。**内容此刻已备好 ≠ 可以现在勾**——提前勾是自欺。现场填表时对着本表核一项、勾一项。
> A tick means "verified word-for-word on site." Having the text ready now is **not** a reason to tick in advance. Verify, then tick.

**图例 / Legend**：🟢 内容已定稿，现场只需确认粘贴无误 / text final, just confirm the paste；🟡 现场动作，做完才勾 / action, tick after doing；🔴 阻塞项，人/钱到位前**不可勾** / blocked, do NOT tick before names/funds land。

### 🟢 内容字段（副本已定稿，现场粘贴后逐项确认）
### Green — content fields (final text; confirm after pasting)

- [ ] ① 项目名称：数字基础设施标题，非"B2B 撮合平台" / digital-infrastructure title, not "B2B exchange"
- [ ] ② Description：三项数字服务 + 3C 场景句 + `USD 22,500 / 5 phases / 8 months` 预算句齐全 / three services + 3C sentence + budget sentence
- [ ] ③ Problem：四条缺口 + 品类中性句（不独指 3C）/ four gaps + category-neutral sentence
- [ ] ④ Risks：散文段落，**五类风险**，与 UVP 五条主张 1:1 对位 / prose, five risk areas, 1:1 with UVP
- [ ] ⑤ UVP：散文段落，五条主张每条以用户收益收尾 / prose, five claims each ending in user benefit
- [ ] ⑥ Milestones：5 阶段齐全，合计 **$22,500**，每阶段 3 技能标签 / 5 phases, **$22,500**, 3 tags each
- [ ] ⑦ 代币口径：全文无 "不可交易 / non-tradable"，用三层口径（效用限定 + 不承诺价值/不主动做市 + SidraDex 自由转让）/ no "non-tradable"; three-layer position
- [ ] ⑧ 四分法：16.5 / 16.5 / 33 / 34 官方固定值 / fixed four pools
- [ ] ⑨ 岗位：14 类、18 人、规划 share 合计 **100%**（filled 状态见 🔴）/ 14 roles, 18 people, planned shares **100%**
- [ ] ⑩ AAOIFI：四板块齐全，语气 `significant potential ... subject to review` / four sub-sections, "significant potential"
- [ ] ⑪ Reports：仓库链接 + 5 个数字类标签，无实物/库存类 / repo link + 5 digital tags

### 🟡 现场动作（提交表单时做完才勾）
### Yellow — actions on site (tick only after doing)

- [ ] ⑫ 若从提案派生稿提交：**删除第 0 节内部说明**（"定位改写说明"不能给审核方看）/ delete Section 0 internal notes
- [ ] ⑬ 英文字段只贴 EN，中文对照不进表单 / paste EN only, not the Chinese translation
- [ ] ⑭ 全文禁用词清零：库存/发货/物流/线下业务/股东/分红/保本/升值承诺；结算币种不写死 / no banned words; no fixed settlement currency
- [ ] ⑮ **融资口径专项核对**：Description 预算句、Milestones 合计、Risks 模板声明三处均为 `$22,500`，无 `$500,000 / $5 million` 残留 / verify the three budget spots all read $22,500

### 🔴 阻塞项（人/钱到位前不可勾——勾了就是虚假陈述）
### Red — blocked (do NOT tick before names and funds land; ticking is a false statement)

- [ ] ⑯ owner 账号完成 KYCPort 实名 + 绑定钱包，由 owner 提交 / owner KYC-verified with bound wallet
- [ ] ⑰ 2000 SDA 出资到位（当前 0 / 0 出资人）/ 2000 SDA contributed (currently 0/0)
- [ ] ⑱ 5 国区域代表实名认领（当前仅规划岗）/ 5-country reps named (planned slots only)
- [ ] ⑲ 关键岗位 filled 从 0/N 改 Full、share 按实际认领调整 / roles filled 0/N → Full, shares adjusted
- [ ] ⑳ 测试网地址/交易哈希、审计报告、存证哈希（按里程碑 2–4，非提交前置）/ testnet addresses, audit, attestation hashes (milestones 2–4)

> **提交判据 / Submission gate**：🟢 + 🟡 全勾即可提交（内容与动作闭环）；🔴 全部留空是正常的——它们是**上线门槛**，不是提交门槛。若表单强制填写 🔴 项，只填结构不编人名。
> Green + Yellow complete = submit. All Red empty is expected — they are launch requirements, not submission requirements. If the form forces a Red field, fill structure only; never invent names.

---

*整理日期 / Compiled: 2026-12-07。字段结构参照 ForestLand Network 公开项目页；内容取自 MIZAN 申请提案定稿（线上 commit `fac91fa`）。*
*Field structure referenced from the public ForestLand Network project page; content from the MIZAN application proposal final draft (online commit `fac91fa`).*
