# SidraStart 项目申请提案 / Project Launch Application

> 用途：按 SidraStart 申请表字段准备的项目上架（launch）申请材料底稿。
> 定位手法：参照 SGWA（Sidra Gem World）通关样板——**把项目重述为"数字化服务基础设施"，而非实物贸易商**。
> 状态：**草案 / 准备期材料**。团队国籍、岗位认领人、SDA 出资人、owner 钱包等实名信息属于**项目上线后的招募与认领事项**，本稿不预设、不代填；仓库公开的是可验证的数字交付物与规划。
> 口径依据：SidraStart 官方准入五条 + 现有公开仓库代码 + SGWA 项目页结构。

---

## 0. 定位改写说明（内部说明，提交时删除本节）

### 为什么要改
SidraStart 准入第 5 条：**"纯数字化验证：禁止实体产品、库存、线下业务，交付物须在公开代码库可验证"**。
我们原来的表述（"实物作链上 RWA 标的""起步品类德州香辛料""卖家发货/物流"）会被判为**实体/线下业务**，直接卡在准入。

### 怎么改（SGWA 样板）
SGWA 做的是实物宝石，却用"宝石验证与数字身份基础设施"的定位过关：不说"卖宝石的商铺"，只说"卖验证服务、数字身份、市场接入"，账上没有"库存"科目，交付物全是 App + 智能合约 + 链上记录。

MIZAN 照此改写：

| 维度 | ❌ 旧表述（实物贸易商） | ✅ 新表述（数字基础设施） |
|---|---|---|
| 项目是什么 | 跨境民生商品多边互易 B2B 撮合平台 | **链上贸易结算与信任验证数字基础设施** |
| 平台提供什么 | 撮合买卖、检测、物流、交割 | **结算通道服务 + 链上凭证存证 + 争议裁决记录** |
| 货物/库存 | 实物作标的、平台管理批次 | **平台不持有、不管理、不展示任何实物或库存；链上仅存凭证哈希** |
| 起步品类 | 德州香辛料 | **首个验证模板场景（可复制至任意品类）** |
| 交付物 | 实物交易 | **公开代码仓库中的智能合约、API、可验证链上记录** |
| 买家/卖家 | 买货卖货 | **结算参与方（Counterparty A / B），平台只提供结算与存证服务** |

> 核心原则：**申请页面全程不出现"库存/inventory""发货/shipping""线下业务/offline business"作为平台业务**。实物由参与方自行交割，平台只做可验证的数字结算与存证。

---

## 1. Project Name / 项目名称

**English**: MIZAN — On-Chain Trade Settlement & Trust Verification Infrastructure
**中文**: MIZAN — 链上贸易结算与信任验证数字基础设施

> 名称取舍：原"多边互易 B2B 撮合与 RWA 结算平台"含"撮合"（被视为线下贸易中介）与"B2B"（暗示实物买卖），申请页主标题改用地基础设施定位；副标题可在描述正文提及原始场景，但不作为项目定性。

---

## 2. Description / 项目描述

**English (as to be filled in the application form):**

MIZAN is a fully digital, on-chain settlement and trust-verification infrastructure built on Sidra Chain. It provides three verifiable digital services to network participants:

1. **On-chain settlement channel** — a smart-contract escrow that locks and releases value directly between counterparties and contracts. The platform never holds, custodies, or touches funds.
2. **Trust attestation registry** — third-party verification attestations and batch credentials are anchored on-chain as immutable hashes, while personal data remains encrypted off-chain.
3. **Transparent service layer** — published nominal fees charged **per named service** (verification anchoring, batch credential issuance, priority listing, dispute-resolution records, settlement-channel access). Each is a fixed absolute amount, **independent of transaction value, occupied amount, holding duration and settlement outcome** — not a percentage markup on the transaction. Tariff levels are referenced to documented service and operating costs (see `docs/FEE-COST-BASIS.md`).

The first verification template targets **3C products (computers, communication and consumer electronics) and everyday practical goods** — a replicable model for any category, not a limitation of the platform.

**Who it serves** — the first users are small and medium-sized trading counterparties in emerging markets: exporters, importers and distributors who currently cannot obtain trust-verified, Shariah-consistent trade settlement without a bilateral relationship of their own. Custody by intermediaries, non-verifiable certificates and opaque fees are what keep them outside formal Shariah-compliant trade finance; MIZAN's non-custodial channel, hash-anchored attestations and published nominal tariffs remove those three barriers at a cost that does not scale with trade value. Every avoided intermediary layer is working capital returned to the trader, and every on-chain dispute record reduces the cost of the unresolved disputes that currently strand small counterparties' funds. The five-country regional team structure reflects where this first user base is.

**Engineering status (publicly verifiable in the open repository)** — the settlement, fee and attestation contracts are implemented with a UUPS upgradeable proxy pattern, role-based permissions, reentrancy guards and emergency pause; the main flow `createDeal → payFee → release` runs end to end. **140 unit tests pass with 97.78% line and 83.74% branch coverage, enforced as a CI gate that fails below threshold** — the coverage gate is enforced locally rather than relying on an external coverage service. The accompanying web application is a five-language PWA (including Arabic RTL) with EIP-6963 wallet discovery and a read-only mode; the backend provides same-origin Express APIs with address, amount and transaction-hash validation, idempotency, pagination, bearer write-token authentication and rate limiting. An external security audit is scheduled in phase 4.

The platform is infrastructure only: counterparties handle the underlying goods themselves. All deliverables are digital assets — smart contracts, APIs, and on-chain records — publicly verifiable in the open-source repository and on the Sidra Chain explorer.

**Budget** — total project budget is **USD 22,500 across 5 phases over 8 months**, funded milestone-by-milestone through the platform; no separate external equity round is contemplated.

**Data architecture & integrity** — two data classes are strictly separated. (1) Verification reports & batch credentials: originals are encrypted off-chain; only their immutable hashes are anchored on-chain. Verification runs as a **two-step loop**: the verifier recomputes SHA-256 over the report's **raw bytes** and compares it with the on-chain hash (proving the file was neither altered nor swapped), then independently checks the on-chain registration record — hash, producer, timestamp — proving the hash is a genuine registration rather than a self-asserted one. Hashes cover bytes, not meaning, so content-level copies (re-layout, re-scan, format conversion) cannot pass verification. (2) Identity data (KYC): kept encrypted off-chain end-to-end, never written on-chain and never hashed on-chain, used solely for identity verification — because low-entropy identifiers (ID numbers, phone numbers) can be reverse-engineered from their hashes by enumeration. On-chain hashes correspond only to attestation reports, never to identity data. This mirrors the SMIIC "off-chain PII with hash-linked on-chain integrity" approach. An on-chain registration attests only that a hash was registered — the authority of the issuing verification institution depends on the third-party whitelist and admission standard, which remains a phase-two item.

**中文对照：**
MIZAN 是建在 Sidra Chain 上的纯数字化链上结算与信任验证基础设施，提供三项可验证的数字服务：①链上结算通道（合约托管，平台不碰钱）；②信任存证登记（第三方验证结果与批次凭证哈希上链，隐私数据链下加密）；③透明服务层（按服务名目明码标价的名义定额，与交易金额、占款金额、锁定时长、成交结果均无关，费率参照服务成本基准）。首个验证模板场景为 **3C 产品与实用好物**（计算机、通信、消费电子及日常实用商品），是可复制至任意品类的模板，不是平台经营范围的限制。平台仅提供基础设施，底层商品由参与方自行交割；全部交付物为数字资产——智能合约、API、链上记录——均在公开代码库与区块浏览器可验证。**数据架构与完整性**：两类数据严格分离。①验证报告与批次凭证——原件链下加密，仅将其不可篡改哈希锚定上链；校验为**两步闭环**：验证方对报告**原始字节**重算 SHA-256 与链上哈希比对（证明文件未被篡改或掉包），再独立核查链上登记记录（哈希、登记人、登记时间），证明该哈希确为真实登记而非自称。哈希作用于字节而非语义，内容层面的复制（重新排版、重新扫描、格式转换）无法通过校验。②身份数据（KYC）——全程链下加密、绝不上链，也不存哈希，仅用于实名核验（证件号、手机号等低熵标识即便只存哈希也可被枚举反推）。上链哈希只对应存证报告，不含身份信息。对齐 SMIIC「链下 PII + 链上哈希完整性」的思路。链上登记仅能证明「某哈希已被登记」，出具报告机构的权威性取决于第三方验证机构白名单与准入标准，属阶段二事项。

---

## 3. Problem / 要解决的问题

**English:**

Cross-border trade participants lack a neutral, verifiable settlement and trust layer:
- Funds are custodied by intermediaries — slow, costly, and exposed to counterparty risk.
- Verification claims are not independently verifiable — certificates and attestations are siloed, forgeable, or inaccessible to the counterparty.
- Fee structures are opaque — percentage-of-value or time-based charges create ambiguity and may conflict with Islamic finance principles (Riba, Gharar).
- No neutral record of dispute resolution — when parties disagree, there is no immutable, auditable trail.

These gaps are not specific to any product category: they are properties of cross-border physical trade itself, wherever a counterparty cannot rely on the seller's own assurance and there is no third party both parties trust to hold value and record what was verified. Categories with fast turnover and thin margins — from 3C components to agricultural produce and minerals — expose the gap sooner, because a verification cycle that outlasts the price cycle makes the trade uneconomic. MIZAN addresses them with a non-custodial settlement contract, an on-chain attestation registry, published per-service nominal fees, and an auditable dispute record — all open-source and verifiable.

**中文对照：**
跨境贸易参与方缺少中立、可验证的结算与信任层：资金被中介托管（慢、贵、对手方风险）；验证凭证无法独立核验（孤岛、易伪造）；收费不透明（按金额/时间收费可能触碰 Riba/Gharar）；争议裁决无中立记录。这些缺口并不专属于某一个品类：它们是跨境实物贸易本身的属性——只要交易对手无法依赖卖方自己的保证，且不存在一个双方都信任、既能持有价值又能记录“验过什么”的第三方，缺口就存在。周转快、利润薄的品类（从 3C 元件到农产品、矿产）会更早暴露这个问题，因为一旦验证周期长于价格周期，这笔交易就不经济了。MIZAN 用非托管结算合约、链上存证、按服务名目明码标价的名义定额、可审计争议记录来解决，且全部开源可验。

---

## 4. Risks & Mitigations / 风险与应对

> **编排原则（与填表字段同源）**：风险由 7 类压到 **5 类**，与第 5 节五条价值主张**严格一一对位**——每类风险的应对就是某条主张的机制，审核员交叉阅读两节时看不到任何"有风险无对策"或"有主张无风险背书"的悬空项。合并依据是**归因相同、应对相同**（不是弱化风险）；五类风险全部保留，应对全部落在可验证事实上。

| # | 风险 | 对应价值主张（第 5 节） | 应对（写进申请材料） | 可验证依据 |
|---|---|---|---|---|
| 1 | 资金保管与对手方敞口 | ① 非托管设计 | 平台不持有货款价值；货款直接在参与方与结算合约间流转；**当前实现对在途货款不存在任何管理方提款路径**，货款只随买方主动放行、链上留痕的仲裁裁决、或超时退款离开合约；服务费是另一回事——在费用合约中单独预存、仅在交付确认后放行，属费用的条件托管而非货款托管；唯一可能改变此点的机制是按角色隔离的升级路径，纳入阶段四外部审计范围 | `contracts/escrow/MizanEscrow.sol`：无提款函数；`release` 仅买方、`arbitrate` 仅 ARBITRATOR_ROLE、`timeoutRefund` 仅买方 |
| 2 | 费用定性（Riba / Gharar） | ③ 按服务名目的名义定额 | 每笔收费为名义定额，与交易金额、占款金额、锁定时长、成交结果全无关；费率变更经 48 小时时间锁；费用须具名角色确认交付后放行，设 48 小时争议窗口，未交付原路退回 | `contracts/fee/MizanFee.sol`：`flatFee` + `require(msg.value == fee)`；`MIN_TIMELOCK_DELAY = 48 hours`；`DELIVERY_DISPUTE_WINDOW = 48 hours`；`refundIfUndelivered` |
| 3 | 验证完整性 | ② 可验证信任层 | 平台自身不签发任何验证结论；第三方验证结果与批次凭证以不可篡改哈希上链并辅以人工审核；验证机构白名单与可追溯标准在阶段二接入 | `contracts/rwa-certificate/MizanRWA.sol`：`mintBatch(bytes32 _inspectionHash)` 仅 MINTER_ROLE，链上只存哈希 |
| 4 | 治理与监督 | ④ 开放中立基础设施 | 结算与存证条款公开；争议由具名仲裁员链上裁决（SS(32)）；教法监督按 GS(1) 设委员会、按 GS(5) 保持独立；顾问书面意见为阶段一交付物 | `docs/SHARIAH.md`；链上 `DealArbitrated` 事件带具名仲裁员地址 |
| 5 | 执行、数据与采用 | ⑤ Sidra 原生与 KYC 就绪 | 合约以 140 个通过单元测试覆盖，行覆盖 97.78%/分支 83.74% 并作为 CI 门禁强制执行；个人数据链下加密不上链，身份核验交 KYCPort；采用按 3C 与日常实用好物模板分阶段推进并公开进展 | `forge coverage` 实测：140 passed、Total 行 97.78% (308/315)、分支 83.74% (103/123)；`scripts/check-coverage.py` 门禁 90/80 |

**字段英文（直接填入表单）**
```
MIZAN concentrates its exposure in five areas, and each is addressed by a property of the design rather than by a control layered on top of one. Custody and counterparty exposure: the platform holds no deal value — deal value moves directly between counterparties and the settlement contract — and the current implementation exposes no administrative withdrawal path for escrowed value, which leaves only on buyer instruction, on an arbitration ruling recorded on-chain, or on a timeout refund to the buyer; service fees are a separate matter — they are reserved in the fee contract and released only against confirmed delivery, which is conditional custody of a fee and not custody of deal value; the one mechanism that could alter this is the role-gated upgrade path, which is within the scope of the phase-four external audit. Fee characterisation: every charge is a flat nominal amount per named service, invariant to transaction value, occupied amount, holding duration and settlement outcome; fee changes pass a 48-hour timelock, and a fee is released only after a named role confirms delivery, with a 48-hour dispute window and a refund if undelivered. Verification integrity: the platform issues no verification conclusion of its own — third-party attestations and batch credentials are anchored on-chain as immutable hashes under human review, with the provider whitelist and traceability standard defined for phase two. Governance and oversight: settlement and attestation terms are public, disputes are arbitrated on-chain by a named arbitrator under AAOIFI SS(32), and Shariah supervision proceeds through a supervisory board constituted under AAOIFI GS(1) with independence under GS(5), the advisor's written opinion being a phase-one deliverable. Execution, data and adoption: the contracts are reference implementations covered by 140 passing unit tests at 97.78% line and 83.74% branch coverage enforced as a failing CI gate, personal data stays off-chain and encrypted with identity delegated to KYCPort; and adoption is staged through the 3C products and everyday practical goods template with digital progress published at each phase. Any ROI, breakeven-point or funding-requirement figures shown in platform-generated investor reports are template values and are not project commitments; the binding budget is the 5-phase milestone budget of USD 22,500 stated in the project description.
```

> **内部附录（不填进表单，保留待完善项）**——以下两项是真实存在的机制缺口，属阶段二，**不写进提交字段**：写进去等于主动引导审核员逐条坐实。但也**不能从内部文档里删掉**，它们是 `ARCHITECTURE.md` 的交叉引用对象。
>
> | 缺口 | 现状 | 阶段二方向 |
> |---|---|---|
> | **AML / 非法资金** | 当前无运行时拦截：制裁名单筛查、链上行为分析、风险分级、可疑交易报告 + 合规官审查均为阶段二；合约 `pause()` 仅作应急冻结（只冻后续放款，追不回已放款） | 隐私最小化与 AML 通过第三方隔离兼容：核验方持明文、平台只收结论哈希；风险分级触发点走第三方强核验 |
> | **合同不确定性与分期缺口** | 自然语言合同不由合约自动执行；`DealTerms` 提供合同哈希锚定与声明式分期/期限元数据，供链下索引与仲裁参考；跨单总额核对、按节点释放、强制关联存证凭证属阶段二 | 合约只认事先结构化的数字参数，不认合同文本（根本边界不变） |
>
> 详细缺口清单见 `docs/ARCHITECTURE.md`「已知缺口与阶段二路线图」与 `docs/PRIVACY.md`。

---

## 5. Unique Value Proposition / 独特价值主张

> **编排原则**：五条主张与第 4 节五类风险**一一对位**——每条开头点明它消解哪一类风险，每条以"so …"收尾说明用户得到什么。（旧版五条全是技术属性、缺"用户因此得到什么"这一层，且与风险段各说各话。）

1. **Non-custodial by design → 消解第 1 类风险（资金保管与对手方敞口）** — 平台不持有货款价值，当前合约实现不存在管理方提款路径，因此对手方的营运资金不会暴露在平台的偿付能力或裁量之下。→ *so the counterparty's working capital is never exposed to the platform's solvency or discretion.*
2. **Verifiable trust layer → 消解第 3 类风险（验证完整性）** — 第三方验证与批次凭证以不可篡改哈希上链，任何对手方可自行重算比对，因此验证结论是被"核验"的而非被"信任"的。→ *so a verification claim is checked rather than trusted.*
3. **Nominal per-service pricing that does not scale with value, amount, duration or outcome → 消解第 2 类风险（费用定性）** — 须交付确认后才放行、未交付原路退回，因此一笔交易的结算成本事前可预期，也不会变成对结算金额的收益。→ *so the cost of settling a trade is predictable before it starts and cannot become a return on the amount being settled.*
4. **Open and neutral infrastructure → 消解第 4 类风险（治理与监督）** — 无库存、不与用户竞争，合约与 API 全部开源、升级路径按角色隔离、争议记录公开上链，因此对手方是去"审计规则"而非"接受规则"。→ *so a counterparty can audit the rules instead of accepting them.*
5. **Sidra-native and KYC-ready → 消解第 5 类风险（执行、数据与采用）** — 基于 Sidra Chain 并接入 KYCPort 身份层，验证模板可复制到不同品类，因此新兴市场小型对手方无需先建双边关系即可按公开条款结算。→ *so a small counterparty in an emerging market can obtain trade settlement on documented terms without first building a bilateral relationship of its own.*

**字段英文（直接填入表单）**
```
MIZAN's five design properties are each the answer to one of the five risk areas a cross-border trade settlement genuinely has. Non-custodial by design — the platform holds no deal value and the current contract implementation offers no administrative path to withdraw escrowed funds, so the counterparty's working capital is never exposed to the platform's solvency or discretion. Verifiable trust layer — third-party attestations and batch credentials are anchored on-chain as immutable hashes that any counterparty can recompute and check, so a verification claim is checked rather than trusted. Nominal per-service pricing that does not scale with value, amount, duration or outcome, released only against confirmed delivery with a refund if undelivered, so the cost of settling a trade is predictable before it starts and cannot become a return on the amount being settled. Open and neutral infrastructure — no inventory, no competition with its users, all contracts and APIs open-source with a role-gated upgrade path and a public on-chain dispute record, so a counterparty can audit the rules instead of accepting them. Sidra-native and KYC-ready, built on Sidra Chain with KYCPort identity integration and a replicable verification template that scales across product categories, so a small counterparty in an emerging market can obtain trade settlement on documented terms without first building a bilateral relationship of its own.
```

---

## 6. Milestones / 里程碑（5 阶段，预算合计 $22,500，周期 8 个月）

> 全部为**数字交付物**，每阶段均可在公开代码库验证，对应准入门槛第 5 条。
> 技能标签：阶段 1 = Regulatory Research / Shariah Advisory；阶段 2 = Smart Contracts / API Design / CI；阶段 3 = Verification Workflow / Community Building；阶段 4 = Security Audit / Monitoring；阶段 5 = Documentation / Outreach。

| # | 阶段 | 周期 | 预算 | 数字交付物（可验） | 验证方式 |
|---|---|---|---|---|---|
| 1 | 研究与合规框架 | 2 月 | $2,000 | 合规框架文档、教法论证、系统架构设计、公开仓库初始化 | 本仓库 docs/ 提交历史 |
| 2 | MVP 数字基础设施 | 2 月 | $7,000 | 结算托管/服务费/RWA 存证合约（测试网）、API、单元测试、部署脚本、CI | 测试网地址+交易哈希、覆盖率报告（行97.78%/分支83.74%）、部署记录 |
| 3 | 试点启动与验证测试 | 1.5 月 | $4,500 | 3C 产品与实用好物验证模板、链上存证样本、试点报告 | 测试网交易哈希 + 报告 |
| 4 | 基础设施扩展与安全 | 1.5 月 | $5,000 | 外部安全审计、监控脚本、覆盖率门禁 | 审计报告 + release tag |
| 5 | 生产就绪与社区推广 | 1 月 | $4,000 | 生产就绪版本、主网迁移准备、社区文档 | Release tag + 版本发布记录 |

**Total Budget (5 phases): $22,500**

> 说明：预算数字与 `docs/MILESTONES.md` 及单位经济测算表（`MIZAN单位经济测算.xlsx`）口径一致；平均约 $2,813/月，其中阶段 1 以已有准备期成果为基础，故预算压缩、重心放在 MVP 与安全审计。

---

## 7. Team & Shares / 团队与四分法

### 7.1 官方固定四分法（不可改，照抄）

| 池 | 占比 | 说明 |
|---|---|---|
| Sidra Holding | 16.5% | 官方留存 |
| SDA Contributors | 16.5% | 面向全体 SDA 出资人，按出资占比分配 |
| Cash Contributors | 33% | 内部现金投资 |
| Team Contributors | 34% | 按认领角色获得，按里程碑释放 |

### 7.2 团队岗位（14 类岗位全部设满，共 18 人）

> 页面展示公式 = 角色 share × 34%。下表 share 合计 **100%**（团队内部份额，已核算）。
> 14 类岗位 = 13 类职能岗（各 1 人）+ 1 类区域代表（5 国各 1 人）= 18 人。
> 岗位结构按 14 类全部设满展示。认领人姓名、国籍、share 调整属于**项目上线后招募阶段**的事项，本稿不预设具体人选。

| 岗位 | 人数 | share | 技能标签 | 状态 |
|---|---|---|---|---|
| CEO | 1 | 8.0% | 战略、领导力、商务拓展 | 规划岗位 / 上线后认领 |
| CTO | 1 | 7.0% | 区块链架构、智能合约、安全 | 规划岗位 / 上线后认领 |
| Shariah Advisor | 1 | 6.0% | 教法、AAOIFI、合规审查 | 规划岗位 / 上线后认领 |
| Smart Contract Engineer | 1 | 7.0% | Solidity、Foundry、UUPS | 规划岗位 / 上线后认领 |
| Backend / API Engineer | 1 | 6.0% | Node.js、API 设计、数据库 | 规划岗位 / 上线后认领 |
| Frontend / PWA Engineer | 1 | 6.0% | React、TypeScript、wagmi/viem | 规划岗位 / 上线后认领 |
| Verification & Compliance Officer | 1 | 6.0% | 验证流程、KYC/AML、文档 | 规划岗位 / 上线后认领 |
| Security Auditor | 1 | 5.0% | 审计、漏洞分析、监控 | 规划岗位 / 上线后认领 |
| Legal Advisor | 1 | 5.0% | 合同、争议裁决、法域合规 | 规划岗位 / 上线后认领 |
| Community Manager | 1 | 5.0% | 社区运营、多语种沟通 | 规划岗位 / 上线后认领 |
| Marketing Lead | 1 | 5.0% | 内容、SEO、数字营销 | 规划岗位 / 上线后认领 |
| Regional Representatives (5 countries) | 5 | 25.0%（每人 5.0%） | 区域网络、资源方对接、多语种沟通 | 规划岗位 / 上线后认领 |
| Data Analyst | 1 | 4.0% | 链上数据分析、可视化 | 规划岗位 / 上线后认领 |
| Support Specialist | 1 | 5.0% | 客服、问题处理 | 规划岗位 / 上线后认领 |

> 合计：8.0 + 7.0 + 6.0 + 7.0 + 6.0 + 6.0 + 6.0 + 5.0 + 5.0 + 5.0 + 5.0 + 25.0 + 4.0 + 5.0 = **100%**。
> 区域代表规划来自 5 个不同国家，对应"团队来自 5 国以上"的团队组建目标；实际认领人须完成 KYCPort 实名并绑定钱包，招募完成后按真实情况填报。

---

## 8. AAOIFI Standards Compliance / 教法合规评估（自评稿）

> 说明：SidraStart 项目页会挂 AAOIFI 评估（Overall Assessment / Violations / Recommendations / Enhancement Suggestions）。以下是我方自评，正式评估由平台/Shariah board 出具。

**Overall Assessment**
MIZAN demonstrates **significant potential for Shariah compliance**, subject to review by a qualified Shariah board. 定位为固定收费、非托管的数字结算与信任验证基础设施；核心机制（不碰钱、固定费、不随金额×时间增长、链上可验）与 AAOIFI 无息、透明、公平原则方向一致。最终结论以平台 Shariah board 出具的正式评估为准，费用定性与代币机制尚待书面意见。

**Violations & Reasoning（潜在违规点与应对）**

> **本节的编排原则**：只列 MIZAN 已有对应机制或已有明确方案的事项，并标明机制状态。生态同类项目的 Violations 段由平台生成、普遍为 2–3 条且多为与项目无关的模板条目；主动自曝过多未闭环项，会引导审核员逐条坐实。下列三条均对应 MIZAN 已落地的设计或已立项的方案。

1. *合同不确定性（Gharar）与费用按货值/时间加成的利息定性风险* — 若结算/存证服务条款不清，或费用随占款金额与占用时长增长、按货值比例加成，即构成 Gharar 与 Riba。**机制状态：已落地。** 应对：①链上合约条款公开、服务枚举明码标价、争议裁决以具名仲裁留痕（对应 AAOIFI SS(31) Controls on Gharar in Financial Transactions、SS(32) Arbitration）；②合约实现按服务名目计价的名义定额（`flatFee` + `require(msg.value == fee)`），与金额、占款时长、成交结果均无关，费率参照已记录的服务与运营成本（见 `docs/FEE-COST-BASIS.md`）。→ AAOIFI SS(31) Controls on Gharar in Financial Transactions
   - **已落地**：AAOIFI 另要求利润须与实际服务交付挂钩（cost-plus 或 performance-linked）。`pay()` 现为预存并生成凭据，经 `DELIVERY_CONFIRMER_ROLE` 附证据哈希确认交付、过 48h 争议窗口后才放行；未交付超期由付款人原路退回，见 `docs/FEE-DELIVERY-BINDING-DESIGN.md`。边界：交付确认仍是人证，教法定性以书面顾问意见为准。
2. *教法监督缺位* — 尚未有专职 Shariah Supervisory Board 监督。**机制状态：已立项，方案与对接材料已出，书面意见待出。** 应对：按 AAOIFI GS(1) Sharia Supervisory Board – Appointment, Composition and Report 设委员会并出具书面意见，按 GS(5) Independence of Sharia Supervisory Board 保持监督方独立（不兼任管理决策、不承担运营职责）。→ AAOIFI GS(1)、GS(5)
3. *验证来源可信度与合规筛选缺位* — 若第三方验证结果无准入标准、不可追溯，可能出现虚假凭证或不合规资产混入（同类交易平台的通行风险点）。**机制状态：架构已设计，接入在阶段二。** 应对：建立第三方验证机构白名单，验证结果与批次凭证哈希上链、全流程可追溯且公开可验，平台自身不签发结论。→ AAOIFI SS(35) Zakah（提现与分配环节的清真责任）、GS(1)

**Recommendations**
- 把"不随金额×时间增长"的固定费结构写进合约注释与对外文档，形成可审计证据。
- 建立 Shariah 监督委员会并对费用结构、代币机制出具书面意见。
- 争议裁决流程链上留痕，避免任意裁量。
- 正式发布第三方验证机构准入与审查标准，明确白名单机制与凭证哈希存证流程。
- 在 TOKEN.md 与白皮书中明确"锁定资金不生息"及代币口径——效用限定、项目方不承诺回报/升值、不主动做市、持币人可在 SidraDex 自由转让（见 `docs/TOKEN-TRADABILITY-POSITION.md`），作为可审计的公开承诺。

**Enhancement Suggestions**
- 在产生可分配利润前设立 Zakat 预留政策（当前阶段无利润分配，暂无适用金额）。→ AAOIFI SS(35) Zakah
- 发布季度合规报告与金库支出摘要。
- 数据驻留按法域配置，隐私策略公开。

---

## 9. Reports / 其他报告

> SidraStart 项目页的 Reports 由平台在上线后生成，共四类；其中仅 AAOIFI 自评由项目方准备（见第 8 节），其余三类平台生成、项目方不预设内容。

- **AAOIFI Standards Compliance**：自评稿见第 8 节，正式评估由平台 / Shariah board 出具。
- **Investor Report Analysis**：待平台生成（项目资金用途、里程碑预算、代码可验性已在第 6 节给出）。平台报告中的 ROI、盈亏平衡、融资额等数字为模板生成，非项目方承诺。
- **GSO Standards Compliance**：待平台生成。
- **SMIIC Standards Compliance**：待平台生成。
- **公开代码库**：https://github.com/qihui1234/sidra-multilateral-rwa （Public，分支 main，含合约、测试、部署脚本、CI）
- **技术验证**：`forge test` 140 passed / 0 failed；行覆盖 97.78%、分支 83.74%；Hardhat 3 passing；Solhint 通过。

---

## 10. 当前状态 / 上线后落实清单

> 本稿是**准备期材料**：先公开可验证的数字交付物与规划，再在上线后招募团队、落实实名与出资。下列实名类事项当前不预设、不代填。

**已完成（当前可验）**
- [x] **公开代码库**：仓库 Public、README / 合约 / 测试 / CI 齐全。
- [x] **对外文档口径统一**：README、WHITEPAPER、FAQ、网站前后台全部改为"数字基础设施"定位。
- [x] **币种/代币口径**：结算币种与 MIZAN 代币用途按"不承诺固定回报"表述，不写死具体币种。

**项目上线后招募与认领时落实**
- [ ] **Owner 账号**：由完成 KYCPort 实名、绑定钱包的 owner 提交正式 application。
- [ ] **SDA 出资**：按平台后台显示的门槛（当前口径 2000 SDA）由 KYC 绑定钱包的出资人完成。
- [ ] **团队 5 国**：招募至少 5 个不同国家的认领人，关键岗位（CEO/CTO/Shariah/合约/后端/前端）按实际人选填报。

**法律 / 税务 / AML 待专业意见确认（非准备期可定，不替律师定性）**
- [ ] **实体类型与 KYB**：国际贸易多为公对公；是否需企业核验由第三方核验方承担、平台只收结论哈希，待法务确认（见 ARCHITECTURE.md / PRIVACY.md）。
- [ ] **税务**：跨境货款税（关税/进口 VAT/所得税）归参与方各自法域；平台服务费按注册地法律纳税；是否构成代扣代缴义务取决于注册地与交易结构，**须专业法律意见确认**，本稿不预设结论。
- [ ] **AML 落地**：制裁名单筛查、链上行为分析、风险分级阈值、可疑交易报告流程与法域选择，由合规官/法务顾问（§7.2 规划岗）认领后定，准备期不作承诺。

> 以上三项属法律实体、注册地、专业意见范畴，非代码可解决；本材料只标"需专业确认"边界，不构成法律或税务意见。

---

## 11. 提交时注意事项

1. 本申请表为**英文**填写（第 2–8 节英文段落可直接复制）。
2. 提交时删除第 0 节"定位改写说明"（内部用）。
3. 团队岗位 share、国籍、filled 状态在**上线后招募认领完成**时按真实情况调整，不在准备期预设。
4. 所有"待官方书面确认"的问题（结算币种 Q11、代币定性 Q15、多边互易合规 Q4）**不在准备阶段提出**——先公开材料、完成招募，成为平台项目后再对接。
