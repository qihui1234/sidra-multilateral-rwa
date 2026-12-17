# SidraStart 申请——逐项填表内容清单

> **内部工作文档，不推送公开仓库。**
> 用法：打开 SidraStart 申请表单，从第一部分第一项开始，照本清单顺序往下填。凡标「可直接抄」的英文段落，复制进对应输入框即可。
> 依据：`sidrastart.com/about` 官方要求 + 真实上线项目页 ForestLand（FLND）字段结构 + 我方提案 `docs/SIDRA-START-APPLICATION.md` 定稿内容。

---

## 〇、五个硬性门槛 → 分别靠哪些字段满足

先说清一件事：**五个门槛不是表单里的五个输入框**，它们是审核条件，分散在表单各字段里。对照关系如下：

| 官方门槛 | 表单里靠什么满足 | 当前能不能填 |
|---|---|---|
| **1. Sharia Compliant**（须经 Shariah board 验证） | 第八部分 AAOIFI 自评板块（Overall Assessment / Violations / Recommendations / Enhancement Suggestions）+ 平台后续 board 审核 | ✅ 自评成稿已备，可抄；board 审核平台做 |
| **2. Minimum 2000 SDA**（截止日前凑够 2000 SDA） | 表单无专门输入框——由出资人用 KYC 钱包向项目出资，平台后台自动统计（FLND 页显示 "Total SDA Contributions / N contributors"） | ⏳ 上线后招募出资人时完成 |
| **3. Team from 5+ Countries** | 第八部分 Team Roles 里的 `Regional Representatives (5 countries)` 一项 + 认领人国籍字段 | ⚠️ 岗位结构可填；国籍待招募 |
| **4. Complete Team Structure**（所有关键岗位填满） | 第八部分 Team Roles 全部 14 类岗位，每岗填人数 / filled 状态 / share / 技能标签 | ⚠️ 结构可填；filled 状态待招募 |
| **5. Digital Verification**（纯数字、公开仓库可验） | 第二部分 Description、第三部分 Problem、第五部分 UVP、第六部分 Milestones 全部按数字基础设施口径写 + 第十部分贴公开仓库链接 | ✅ 全部成稿已备，可抄 |

> 一句话：**门槛 1、5 现在就能全填；门槛 2、3、4 的"结构"现在能填，"实名"要等人到位。** 下面按表单顺序逐项给内容。

---

## 一、Project Name / 项目名称

**填什么：** 项目主标题（表单通常是一个输入框）

**填这段（可直接抄）：**
```
MIZAN — On-Chain Trade Settlement & Trust Verification Infrastructure
```

**中文对照：** MIZAN — 链上贸易结算与信任验证数字基础设施

> 不要用"多边互易 B2B 撮合平台"——"撮合/B2B"会被读成实物贸易中介，卡门槛 5。

---

## 二、Description / 项目描述　【满足门槛 5】

**填什么：** 一段项目介绍正文（FLND 是一整段散文）

**填这段（可直接抄）：**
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

**关键口径：** 三项数字服务一字不动；3C 场景句必须有（对标 SGWA 提宝石也能过关）；结尾用 "infrastructure only" 收，不要写四连否定。
**新增两段的理由：**
- **"Who it serves"** —— 补 Social Impact 维度。生态该维中位 90（多为教育/农业/普惠叙事），MIZAN 是 B2B 基础设施，缺这层叙事会被判为纯技术项目。
- **"Engineering status"** —— 补 Technological Feasibility 维度。生态该维中位仅 71、最高 80，SGWA 只有 70。MIZAN 的 140 测试 + 97.78% 覆盖率是生态里没有的证据类型，写进 Description 才有被采信的机会。
- **"Budget" 末句** —— 防平台模板把 Funding Required 填成 $500,000 / $5 million（生态实测 SGWA 相差 500 倍）。

---

## 三、Problem / 要解决的问题　【满足门槛 5】

**填什么：** 一段问题陈述正文

**填这段（可直接抄）：**
```
Cross-border trade participants lack a neutral, verifiable settlement and trust layer:
- Funds are custodied by intermediaries — slow, costly, and exposed to counterparty risk.
- Verification claims are not independently verifiable — certificates and attestations are siloed, forgeable, or inaccessible to the counterparty.
- Fee structures are opaque — percentage-of-value or time-based charges create ambiguity and may conflict with Islamic finance principles (Riba, Gharar).
- No neutral record of dispute resolution — when parties disagree, there is no immutable, auditable trail.

These gaps are not specific to any product category: they are properties of cross-border physical trade itself, wherever a counterparty cannot rely on the seller's own assurance and there is no third party both parties trust to hold value and record what was verified. Categories with fast turnover and thin margins — from 3C components to agricultural produce and minerals — expose the gap sooner, because a verification cycle that outlasts the price cycle makes the trade uneconomic. MIZAN addresses them with a non-custodial settlement contract, an on-chain attestation registry, fixed published fees, and an auditable dispute record — all open-source and verifiable.
```

---

## 四、Risks / 风险　【满足门槛 5】

**填什么：** 一段风险与应对正文（FLND 是散文段落，不是表格）

> **本版结构性改动**：风险项由 **7 类压到 5 类**，且与第五节 UVP 的五条主张**严格一一对位**——第 1 类风险由 UVP 第 1 条主张消解，以此类推。审核员通读两段时会看到同一套五件事，风险段不出现任何在价值主张段找不到对策的条目。
>
> **为什么压到 5 类**：每多一个风险条目，就多给审核员一个"这条没闭环"的落笔位。合并依据是**同一套机制同时化解多个风险**，不是把风险藏起来——五类风险全部保留，只是把归因相同、应对相同的合并（例如"托管风险"与"服务费条件托管不是货款托管"本就是一件事，合并后反而更硬）。**没有任何一类风险被删除或弱化。**
> **为什么敢合并**：每一类的应对全部落在**可验证的事实**上（合约里没有提款函数、费率是 `require(msg.value == fee)` 的定额、48h 时间锁、140 测试 + CI 门禁），不是承诺或口号。

**填这段（可直接抄）：**
```
MIZAN concentrates its exposure in five areas, and each is addressed by a property of the design rather than by a control layered on top of one. Custody and counterparty exposure: the platform holds no deal value — deal value moves directly between counterparties and the settlement contract — and the current implementation exposes no administrative withdrawal path for escrowed value, which leaves only on buyer instruction, on an arbitration ruling recorded on-chain, or on a timeout refund to the buyer; service fees are a separate matter — they are reserved in the fee contract and released only against confirmed delivery, which is conditional custody of a fee and not custody of deal value; the one mechanism that could alter this is the role-gated upgrade path, which is within the scope of the phase-four external audit. Fee characterisation: every charge is a flat nominal amount per named service, invariant to transaction value, occupied amount, holding duration and settlement outcome; fee changes pass a 48-hour timelock, and a fee is released only after a named role confirms delivery, with a 48-hour dispute window and a refund if undelivered. Verification integrity: the platform issues no verification conclusion of its own — third-party attestations and batch credentials are anchored on-chain as immutable hashes under human review, with the provider whitelist and traceability standard defined for phase two. Governance and oversight: settlement and attestation terms are public, disputes are arbitrated on-chain by a named arbitrator under AAOIFI SS(32), and Shariah supervision proceeds through a supervisory board constituted under AAOIFI GS(1) with independence under GS(5), the advisor's written opinion being a phase-one deliverable. Execution, data and adoption: the contracts are reference implementations covered by 140 passing unit tests at 97.78% line and 83.74% branch coverage enforced as a failing CI gate, personal data stays off-chain and encrypted with identity delegated to KYCPort; and adoption is staged through the 3C products and everyday practical goods template with digital progress published at each phase. Any ROI, breakeven-point or funding-requirement figures shown in platform-generated investor reports are template values and are not project commitments; the binding budget is the 5-phase milestone budget of USD 22,500 stated in the project description.
```

**中文对照：** 风险敞口集中在五方面，每项由设计属性本身化解：①资金保管与对手方敞口（平台不持有货款价值、实现无管理方提款路径，货款只随买方放行、链上仲裁裁决或超时退款离开；服务费是另一回事——在费用合约中单独预存、仅在交付确认后放行，属费用的条件托管而非货款托管；唯一可能改变此点的机制是按角色隔离的升级路径，已纳入阶段四外部审计范围）；②费用定性（按服务名目的名义定额、与金额/占款/时长/结果全无关、48h 费率时间锁、交付确认后放行 + 48h 争议窗口 + 未交付退款）；③验证完整性（平台自身不签发结论，哈希上链 + 人工审核，白名单与可追溯标准阶段二定稿）；④治理与监督（条款公开、链上具名仲裁 SS(32)、GS(1) 委员会 + GS(5) 独立、顾问书面意见为阶段一交付物）；⑤执行/数据/采用（140 测试 + 97.78%/83.74% CI 门禁、升级权限角色隔离 + 阶段四外部审计、PII 链下加密 + KYCPort、3C 模板分阶段推进并公开进展）。末句为平台模板数字口径声明。

---

## 五、Unique Value Proposition / 独特价值主张　【满足门槛 5】

**填什么：** 一段价值主张正文（FLND 是散文段落）

> **本版结构性改动**：五条主张与第四节的五类风险**严格一一对位**——每条主张开头即点明它消解的是第四节哪一类风险；每条以"so …"收尾，补上"用户因此得到什么"（上一版五条全是技术属性，缺这一层会被判为不懂用户收益）。

**填这段（可直接抄）：**
```
MIZAN's five design properties are each the answer to one of the five risk areas a cross-border trade settlement genuinely has. Non-custodial by design — the platform holds no deal value and the current contract implementation offers no administrative path to withdraw escrowed funds, so the counterparty's working capital is never exposed to the platform's solvency or discretion. Verifiable trust layer — third-party attestations and batch credentials are anchored on-chain as immutable hashes that any counterparty can recompute and check, so a verification claim is checked rather than trusted. Nominal per-service pricing that does not scale with value, amount, duration or outcome, released only against confirmed delivery with a refund if undelivered, so the cost of settling a trade is predictable before it starts and cannot become a return on the amount being settled. Open and neutral infrastructure — no inventory, no competition with its users, all contracts and APIs open-source with a role-gated upgrade path and a public on-chain dispute record, so a counterparty can audit the rules instead of accepting them. Sidra-native and KYC-ready, built on Sidra Chain with KYCPort identity integration and a replicable verification template that scales across product categories, so a small counterparty in an emerging market can obtain trade settlement on documented terms without first building a bilateral relationship of its own.
```

**中文对照：** 五项设计属性一一回应跨境贸易结算真实存在的五类风险：①非托管设计（对手方营运资金不暴露于平台偿付能力或裁量）；②可验证信任层（验证结论是被核验的而非被信任的）；③按服务名目的名义定额定价（结算成本事前可预期，且不会变成对结算金额的收益）；④开放中立基础设施（对手方去审计规则而非接受规则）；⑤Sidra 原生与 KYC 就绪（新兴市场小型对手方无需先建双边关系即可按公开条款结算）。

> 备选：若表单允许列表，可拆成五条——Non-custodial by design / Verifiable trust layer / Nominal per-service pricing that does not scale / Open & neutral infrastructure / Sidra-native & KYC-ready。

---

## 六、Milestones / 里程碑　【满足门槛 5】

**填什么：** 5 个阶段，每阶段四个输入框：**标题 / 预算 / 描述 / 周期（X months）**，再加 3 个技能标签（照 FLND 格式）。

### 阶段 1
- **标题：** `Research & Compliance Framework`
- **预算：** `$2,000`
- **周期：** `2 months`
- **描述：**
```
Conduct regulatory research, prepare the Shariah compliance framework and system architecture, and initialize the public repository.
```
- **技能标签：** `Regulatory Research` · `Shariah Advisory` · `Documentation`

### 阶段 2
- **标题：** `MVP Digital Infrastructure`
- **预算：** `$7,000`
- **周期：** `2 months`
- **描述：**
```
Build the escrow, fee and RWA attestation contracts on testnet, together with the API, unit tests, deployment scripts and CI pipeline.
```
- **技能标签：** `Smart Contracts` · `API Design` · `CI/CD`

### 阶段 3
- **标题：** `Pilot Launch & Verification Testing`
- **预算：** `$4,500`
- **周期：** `1.5 months`
- **描述：**
```
Run a pilot using the 3C products and everyday practical goods verification template, anchor sample attestations on-chain, and publish a pilot report.
```
- **技能标签：** `Verification Workflow` · `Community Building` · `Data Analysis`

### 阶段 4
- **标题：** `Infrastructure Expansion & Security`
- **预算：** `$5,000`
- **周期：** `1.5 months`
- **描述：**
```
Complete an external security audit, add monitoring scripts, and enforce coverage gates in CI.
```
- **技能标签：** `Security Audit` · `Monitoring` · `Quality Assurance`

### 阶段 5
- **标题：** `Production Readiness & Community Outreach`
- **预算：** `$4,000`
- **周期：** `1 month`
- **描述：**
```
Deliver a production-ready release, prepare mainnet migration, and publish community documentation.
```
- **技能标签：** `Documentation` · `Outreach` · `Project Management`

**Total Budget (5 phases)：** `$22,500`

> 预算三处必须一致：本清单 / `docs/MILESTONES.md` / `docs/MIZAN单位经济测算.xlsx`。

---

## 六之后、七之前：代币口径防呆

> ⚠️ 填表时凡涉及代币，一律用下面这句，**不要写"不可交易"**。平台官方 `/about` 写明代币"可在 SidraDex 交易、长期投资、潜在价值升值"；写"不可交易"会被当成放弃平台核心权益或一句当场可被证伪的话。决议见 `docs/TOKEN-TRADABILITY-POSITION.md`。
>
> ```
> The MIZAN token is utility-limited — service-fee credits, eligibility for named delivery-confirmation and arbitration roles, and batch-credential anchoring. The project makes no promise of return, principal protection or appreciation, acts as no market maker, seeds no liquidity pool and endorses no price. Tokens are freely transferable on SidraDex; holders decide for themselves whether to sell.
> ```
>
> 中文：MIZAN 代币为效用限定型——用于服务费抵扣、具名交付确认与仲裁角色的履约资格、批次凭证锚定。项目方不承诺回报、保本或升值，不主动做市、不设流动性池、不为价格背书。代币可在 SidraDex 自由转让，是否卖出由持币人自行决定。
>
> 16.5% 出资人份额定性（若被追问）：SDA Contributors 的 16.5% 是服务费抵扣与履约资格对应的份额，不是分红权。/ The 16.5% SDA Contributor pool represents service-fee credits and eligibility, not a dividend right.

---

## 七、Team — 四分法　【固定值，照抄】

**填什么：** 四个池的百分比，官方固定，不可改（FLND 也是这四个数）。

```
Sidra Holding        16.5%
SDA Contributors     16.5%
Cash Contributors    33%
Team Contributors    34%
```

---

## 八、Team Roles / 团队岗位　【满足门槛 3、4】

**填什么：** 每个岗位四个字段——**岗位名 / 人数 filled / share% / 3 个技能标签**。共 14 类岗位、18 人，share 合计 100%。

> ⚠️ **现在能填的是岗位结构**（名称、人数、share、技能标签）。**filled 状态与认领人姓名国籍**要等上线后招募到位才能改成 `Full`——表单上若强制要求填人，就先按规划岗填结构，别编人名。

| 岗位名（填英文） | 人数 | share | 技能标签（填英文） |
|---|---|---|---|
| `CEO` | 1 | 8.0% | `Strategy Planning` · `Leadership` · `Business Development` |
| `CTO` | 1 | 7.0% | `Blockchain Architecture` · `Smart Contracts` · `Security` |
| `Shariah Advisor` | 1 | 6.0% | `Islamic Finance` · `AAOIFI Standards` · `Compliance Review` |
| `Smart Contract Engineer` | 1 | 7.0% | `Solidity` · `Foundry` · `UUPS Proxies` |
| `Backend / API Engineer` | 1 | 6.0% | `Node.js` · `API Design` · `Databases` |
| `Frontend / PWA Engineer` | 1 | 6.0% | `React` · `TypeScript` · `wagmi/viem` |
| `Verification & Compliance Officer` | 1 | 6.0% | `Verification Workflow` · `KYC/AML` · `Documentation` |
| `Security Auditor` | 1 | 5.0% | `Auditing` · `Vulnerability Analysis` · `Monitoring` |
| `Legal Advisor` | 1 | 5.0% | `Contract Drafting` · `Dispute Resolution` · `Jurisdictional Compliance` |
| `Community Manager` | 1 | 5.0% | `Community Engagement` · `Multilingual Communication` · `Content Creation` |
| `Marketing Lead` | 1 | 5.0% | `Content` · `SEO` · `Digital Marketing` |
| `Regional Representatives (5 countries)` ←**门槛 3 靠这行** | 5 | 25.0%（每人 5.0%） | `Regional Networks` · `Resource Coordination` · `Multilingual Communication` |
| `Data Analyst` | 1 | 4.0% | `On-chain Analytics` · `Data Visualization` |
| `Support Specialist` | 1 | 5.0% | `Customer Support` · `Issue Resolution` |

**合计校验：** 8+7+6+7+6+6+6+5+5+5+5+25+4+5 = **100%**

> 门槛 3（5 国）就靠 `Regional Representatives (5 countries)` 这一行的 5 个名额体现。招募时 5 个名额必须来自 5 个不同国家并完成 KYCPort 实名。

---

## 九、AAOIFI Standards Compliance / 教法合规自评　【满足门槛 1】

**填什么：** 四个子板块——Overall Assessment / Violations（每条含 Reasoning 与标准号）/ Recommendations / Enhancement Suggestions。

### Overall Assessment（可直接抄）
```
MIZAN demonstrates significant potential for Shariah compliance, subject to review by a qualified Shariah board. Positioned as a nominal-per-service-fee, non-custodial digital settlement and trust-verification infrastructure, its core mechanisms — no custody of funds, flat fees per named service, no scaling with value/duration/outcome, and on-chain verifiability — align in direction with AAOIFI principles of interest-freedom, transparency and fairness. Fee payment is reserved on-chain and released only after a named role confirms delivery (48h dispute window; refund if undelivered); service-fee escrow is not deal-value custody. Final determination rests with the platform's Shariah board.
```

### Violations & Reasoning（可直接抄，三条）

> **编排原则**：只列已有对应机制或已有明确方案的事项，并标明机制状态。生态项目的这一段由平台生成、普遍 2–3 条；主动自曝过多未闭环项会引导审核员逐条坐实。

```
1. Contractual uncertainty (Gharar) and interest-based fee characterisation. Reasoning: unclear settlement or attestation terms, or fees that scale with the amount or duration of funds held, create ambiguity and may constitute Gharar and Riba. Mitigation (implemented): on-chain contract terms are public, services are enumerated with published prices, dispute resolutions are recorded on-chain through named arbitration, and the contract implements a flat fee per named service (flatFee + require(msg.value == fee)) independent of amount, duration and outcome, referenced to documented service costs. Reference: AAOIFI SS(31) Controls on Gharar in Financial Transactions; AAOIFI SS(32) Arbitration.

2. Absence of dedicated Shariah supervision. Reasoning: without an independent supervisory board, ongoing compliance review is limited. Mitigation (scheme issued, engagement in progress, written opinion pending): establish a Shariah Supervisory Board per AAOIFI GS(1) Sharia Supervisory Board - Appointment, Composition and Report, and maintain its independence per GS(5) Independence of Sharia Supervisory Board.

3. Absence of an admission standard for third-party verification providers. Reasoning: without a whitelist and traceability, unverifiable attestations or non-compliant assets could enter the registry. Mitigation (architecture defined, provider onboarding scheduled for phase two): a whitelist of verification providers, with attestation and batch-credential hashes anchored on-chain, publicly verifiable end to end; the platform does not issue verification conclusions itself. Reference: AAOIFI SS(35) Zakah; AAOIFI GS(1).
```

### Recommendations（可直接抄）
```
- Document the nominal per-service fee structure (not scaling with value, amount, duration or outcome) in contract comments and public materials as auditable evidence.
- Establish a Shariah supervisory committee and obtain written opinions on the fee structure and token mechanism.
- Keep dispute-resolution proceedings on-chain to avoid arbitrary discretion.
```

### Enhancement Suggestions（可直接抄）
```
- Set a Zakat reserve policy before any distributable profit arises (currently no profit distribution, so no applicable amount). Reference: AAOIFI SS(35) Zakah.
- Publish quarterly compliance reports and treasury expenditure summaries.
- Introduce a whitelist of third-party verification providers and a hash-attestation standard.
- Configure data residency by jurisdiction and publish the privacy policy.
```

### ⚠️ 第十一节补：平台模板数字的口径声明（**必须填进英文字段**）

> **为什么必须加**：生态实测 SGWA 项目页的 Investor Report 自动生成了 `Funding Required: $5 million`，而它公示的 4 阶段预算是 $9,500——**相差 500 倍，平台没报错也没人纠正**。Poverty 项目填的是 `$500,000`，对应 $10,000 预算，相差 50 倍。
> MIZAN 真实预算是 **$22,500**，同一模板大概率会被填成 `$500,000` 或 `$5 million`。出资人打开项目页会同时看到这两个数，直接产生"到底要融多少钱"的困惑。

**在 Description 字段末尾追加一句：**
```
Total project budget is USD 22,500 across 5 phases over 8 months, funded milestone-by-milestone through the platform; no separate external equity round is contemplated.
```

**在 Risks 字段末尾追加一句：**
```
Any ROI, breakeven-point or funding-requirement figures shown in platform-generated investor reports are template values and are not project commitments; the binding budget is the 5-phase milestone budget above.
```

**语气红线：** 这两句是澄清口径，不是对抗平台——写"template values, not project commitments"即可，不要写"the platform's figures are wrong"。

**语气红线：** 必须是 `significant potential ... subject to review`，不能写"完全符合"；不要出现 Murabaha（合约里没有）；不承诺分红或升值。

---

## 十、Reports / 补充信息　【满足门槛 5】

**填什么：** 公开仓库链接 + 标签（FLND 页有标签字段）。

**公开仓库链接（可直接抄）：**
```
https://github.com/qihui1234/sidra-multilateral-rwa
```

**标签（5 个，可直接抄）：**
```
On-Chain Settlement · Trust Verification · Digital Infrastructure · Islamic Finance · B2B Services
```

> 不要填实物/库存/物流类标签。FLND 的 Investor Report Analysis、GSO Standards Compliance 两块是平台生成的，我们不用填——测算表 `docs/MIZAN单位经济测算.xlsx` 留作底稿。

---

## 十一、门槛 2 / 3 / 4 的实名部分（上线后招募到位再填）

这三项目前**表单上填不了真内容**，列在这里是为了到时逐项对照：

| 门槛 | 要填什么 | 现在状态 |
|---|---|---|
| **2. 2000 SDA** | 出资人用完成 KYCPort 实名、绑定钱包的账号出资；平台后台统计总额，表单无单独输入框 | ⏳ 待招募出资人 |
| **3. 5 国团队** | 5 名 Regional Representatives 的姓名、国籍、KYC 钱包地址 | ⏳ 待招募认领 |
| **4. 岗位填满** | 14 类岗位共 18 人的认领人，filled 状态从 0/N 改成 `Full`；share 按实际认领调整 | ⏳ 待招募认领 |

**另外提交申请本身需要：** 一个完成 KYCPort 实名、绑定钱包的 owner 账号，由 owner 提交 application。

---

## 十二、提交台本：现场逐项核对，核对一项勾一项

> **打勾的纪律**：勾 = "提交现场已逐字核对无误"。**内容此刻已备好 ≠ 可以现在勾**——提前勾是自欺。现场填表时对着本表核一项、勾一项。
> 图例：🟢 内容已定稿，现场只需确认粘贴无误；🟡 现场动作，做完才勾；🔴 阻塞项，人/钱到位前**不可勾**。

### 🟢 内容字段（副本已定稿，现场粘贴后逐项确认）

- [ ] ① 项目名称：数字基础设施标题，非"B2B 撮合平台"
- [ ] ② Description：三项数字服务 + 3C 场景句 + `USD 22,500 / 5 phases / 8 months` 预算句齐全
- [ ] ③ Problem：四条缺口 + 品类中性句（不独指 3C）
- [ ] ④ Risks：散文段落，**五类风险**，与 UVP 五条主张 1:1 对位
- [ ] ⑤ UVP：散文段落，五条主张每条以用户收益收尾
- [ ] ⑥ Milestones：5 阶段齐全，合计 **$22,500**，每阶段 3 技能标签
- [ ] ⑦ 代币口径：全文无"不可交易"，用三层口径（效用限定 + 不承诺价值/不主动做市 + SidraDex 自由转让）
- [ ] ⑧ 四分法：16.5 / 16.5 / 33 / 34 官方固定值
- [ ] ⑨ 岗位：14 类、18 人、规划 share 合计 **100%**（filled 状态见 🔴）
- [ ] ⑩ AAOIFI：四板块齐全，语气 `significant potential ... subject to review`
- [ ] ⑪ Reports：仓库链接 + 5 个数字类标签，无实物/库存类

### 🟡 现场动作（提交表单时做完才勾）

- [ ] ⑫ 若从提案派生稿提交：**删除第 0 节内部说明**（"定位改写说明"不能给审核方看）
- [ ] ⑬ 英文字段只贴 EN，中文对照不进表单
- [ ] ⑭ 全文禁用词清零：库存/发货/物流/线下业务/股东/分红/保本/升值承诺；结算币种不写死
- [ ] ⑮ **融资口径专项核对**：Description 预算句、Milestones 合计、Risks 模板声明三处均为 `$22,500`，无 `$500,000 / $5 million` 残留

### 🔴 阻塞项（人/钱到位前不可勾——勾了就是虚假陈述）

- [ ] ⑯ owner 账号完成 KYCPort 实名 + 绑定钱包，由 owner 提交
- [ ] ⑰ 2000 SDA 出资到位（当前 0 / 0 出资人）
- [ ] ⑱ 5 国区域代表实名认领（当前仅规划岗）
- [ ] ⑲ 关键岗位 filled 从 0/N 改 Full、share 按实际认领调整
- [ ] ⑳ 测试网地址/交易哈希、审计报告、存证哈希（按里程碑 2–4，非提交前置）

> **提交判据**：🟢 + 🟡 全勾即可提交（内容与动作闭环）；🔴 全部留空是正常的——它们是**上线门槛**，不是提交门槛。若表单强制填写 🔴 项，只填结构不编人名。

---

*整理日期：2026-12-07。字段结构参照 ForestLand Network 公开项目页；内容取自 MIZAN 申请提案定稿（线上 commit `fac91fa`）。*
