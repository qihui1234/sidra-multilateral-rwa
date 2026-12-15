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

The platform is infrastructure only: counterparties handle the underlying goods themselves. All deliverables are digital assets — smart contracts, APIs, and on-chain records — publicly verifiable in the open-source repository and on the Sidra Chain explorer.
```

**关键口径：** 三项数字服务一字不动；3C 场景句必须有（对标 SGWA 提宝石也能过关）；结尾用 "infrastructure only" 收，不要写四连否定。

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

These gaps are especially visible in fast-moving categories such as 3C products and everyday practical goods, where verification and settlement must move at the pace of trade rather than behind it. MIZAN addresses them with a non-custodial settlement contract, an on-chain attestation registry, fixed published fees, and an auditable dispute record — all open-source and verifiable.
```

---

## 四、Risks / 风险　【满足门槛 5】

**填什么：** 一段风险与应对正文（FLND 是散文段落，不是表格）

**填这段（可直接抄）：**
```
As a fully digital settlement and trust infrastructure, MIZAN faces risks around custody, verification integrity, Shariah oversight, fee characterization, smart-contract security, data privacy and market adoption. Custody risk is mitigated because the platform never holds deal value — value moves directly between counterparties and smart contracts; service fees are conditionally held before delivery (not deal-value custody), and contracts are open-source and auditable. Verification fraud is mitigated by anchoring third-party attestations on-chain with human review; AI is assistive only. Shariah oversight will be addressed by appointing a qualified advisor and establishing a supervisory committee (AAOIFI GS 5/2020, 6/2008). The risk that fees are characterized as Riba is mitigated by published nominal fees per named service that do not scale with transaction value, occupied amount, duration or settlement outcome, with tariffs referenced to documented service costs; fee payment is reserved on-chain and released only after a named role confirms delivery, with a 48h dispute window and refund if undelivered (service-fee escrow, not deal-value custody). Smart-contract risk is mitigated by a UUPS proxy design, 140 passing unit tests, 97.78% line and 83.74% branch coverage enforced in CI, and a planned external audit in phase 4. PII leakage is mitigated by keeping personal data off-chain and encrypted, with KYC handled through KYCPort. Market adoption risk is mitigated by validating first with a small-scale 3C products and everyday practical goods template and publishing digital progress each phase.
```

---

## 五、Unique Value Proposition / 独特价值主张　【满足门槛 5】

**填什么：** 一段价值主张正文（FLND 是散文段落）

**填这段（可直接抄）：**
```
MIZAN is non-custodial by design — funds move directly between counterparties and contracts, with zero custody by the platform. It provides a verifiable trust layer where third-party verification and batch credentials are anchored on-chain as immutable hashes. Its fixed, transparent pricing does not scale with amount or time, avoiding interest-based structures. It is open and neutral infrastructure — no inventory, no competition with users, with all contracts and APIs open-source. It is Sidra-native and KYC-ready, built on Sidra Chain with KYCPort identity integration.
```

> 备选：若表单允许列表，可拆成五条——Non-custodial by design / Verifiable trust layer / Riba-free nominal per-service pricing / Open & neutral infrastructure / Sidra-native & KYC-ready。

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
```
1. Potential characterization of service fees as Riba. Reasoning: fees that scale with the amount or duration of funds held may constitute interest. Mitigation: the contract implements a flat fee, documented in the whitepaper and SHARIAH.md, independent of amount and time. Reference: AAOIFI Fiqh Standard No. 5 (Financing).

2. Contractual uncertainty (Gharar). Reasoning: unclear settlement or attestation terms create ambiguity. Mitigation: on-chain contract terms are public, services are enumerated with published prices, and dispute resolutions are recorded on-chain. Reference: AAOIFI Shariah Standard No. 1 (Contracts).

3. Absence of dedicated Shariah supervision. Reasoning: without a supervisory board, ongoing compliance review is limited. Mitigation: appoint a qualified advisor and establish a supervisory committee. Reference: AAOIFI GS 5/2020 and 6/2008.
```

### Recommendations（可直接抄）
```
- Document the nominal per-service fee structure (not scaling with value, amount, duration or outcome) in contract comments and public materials as auditable evidence.
- Establish a Shariah supervisory committee and obtain written opinions on the fee structure and token mechanism.
- Keep dispute-resolution proceedings on-chain to avoid arbitrary discretion.
```

### Enhancement Suggestions（可直接抄）
```
- Set a Zakat reserve policy before any distributable profit arises (currently no profit distribution, so no applicable amount). Reference: AAOIFI Fiqh Standard No. 2 (Zakat).
- Publish quarterly compliance reports and treasury expenditure summaries.
- Introduce a whitelist of third-party verification providers and a hash-attestation standard.
- Configure data residency by jurisdiction and publish the privacy policy.
```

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

## 十二、提交前最后核对（逐条打勾）

- [ ] 第一部分：项目名用地基础设施标题
- [ ] 第二部分：Description 三项数字服务 + 3C 场景句齐全
- [ ] 第三部分：Problem 四条缺口 + 3C 句齐全
- [ ] 第四部分：Risks 是散文段落，七类风险都有
- [ ] 第五部分：UVP 是散文段落
- [ ] 第六部分：5 阶段齐全，预算合计 **$22,500**，技能标签每阶段 3 个
- [ ] 第七部分：四分法 16.5/16.5/33/34
- [ ] 第八部分：14 类岗位、18 人、share 合计 **100%**
- [ ] 第九部分：AAOIFI 四板块齐全，语气是 `significant potential`
- [ ] 第十部分：仓库链接 + 5 个数字类标签
- [ ] 全文不出现"库存 / 发货 / 物流 / 线下业务 / 股东 / 分红 / 保本 / 升值承诺"
- [ ] 全文不写死结算币种
- [ ] 若提交的是 `SIDRA-START-APPLICATION.md` 派生稿，删除第 0 节内部说明

---

*整理日期：2026-12-07。字段结构参照 ForestLand Network 公开项目页；内容取自 MIZAN 申请提案定稿（线上 commit `fac91fa`）。*
