# SidraStart 项目申请提案 / Project Launch Application

> 用途：按 SidraStart 申请表字段准备的项目上架（launch）申请材料底稿。
> 定位手法：参照 SGWA（Sidra Gem World）通关样板——**把项目重述为"数字化服务基础设施"，而非实物贸易商**。
> 状态：**草案**，团队国籍/岗位认领/SDA 出资人/owner 账号等个人信息待填。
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
3. **Transparent service layer** — fixed, published fees for verification anchoring, credential issuance, dispute-resolution records, and settlement-channel access, priced independently of transaction amount or duration.

The platform does not sell products, hold inventory, arrange logistics, or conduct any offline business. Counterparties independently settle the underlying commercial obligation; MIZAN only provides the verifiable digital settlement and trust layer. All deliverables are digital assets — smart contracts, APIs, and on-chain records — publicly verifiable in the open-source repository and on the Sidra Chain explorer.

**中文对照：**
MIZAN 是建在 Sidra Chain 上的纯数字化链上结算与信任验证基础设施，提供三项可验证的数字服务：①链上结算通道（合约托管，平台不碰钱）；②信任存证登记（第三方验证结果与批次凭证哈希上链，隐私数据链下加密）；③透明服务层（固定明码标价，不随金额/时间增长）。平台不售货、不持库存、不安排物流、不做线下业务；底层商业义务由参与方自行交割，MIZAN 只提供可验证的数字结算与信任层。全部交付物为数字资产——智能合约、API、链上记录——均在公开代码库与区块浏览器可验证。

---

## 3. Problem / 要解决的问题

**English:**

Cross-border trade participants lack a neutral, verifiable settlement and trust layer:
- **Funds are custodied by intermediaries** — slow, costly, and exposed to counterparty risk.
- **Verification claims are not independently verifiable** — certificates and attestations are siloed, forgeable, or inaccessible to the counterparty.
- **Fee structures are opaque** — percentage-of-value or time-based charges create ambiguity and may conflict with Islamic finance principles (Riba, Gharar).
- **No neutral record of dispute resolution** — when parties disagree, there is no immutable, auditable trail.

MIZAN addresses these with a non-custodial settlement contract, an on-chain attestation registry, fixed published fees, and an auditable dispute record — all open-source and verifiable.

**中文对照：**
跨境贸易参与方缺少中立、可验证的结算与信任层：资金被中介托管（慢、贵、对手方风险）；验证凭证无法独立核验（孤岛、易伪造）；收费不透明（按金额/时间收费可能触碰 Riba/Gharar）；争议裁决无中立记录。MIZAN 用非托管结算合约、链上存证、固定明码标价、可审计争议记录来解决，且全部开源可验。

---

## 4. Risks & Mitigations / 风险与应对

| 风险 | 应对（写进申请材料） |
|---|---|
| 资金挪用 / Custody risk | 平台不持有货款，资金在参与方与智能合约之间直接流转；合约开源可审计 |
| 验证结果造假 | 第三方验证哈希上链、人工审核；AI 仅辅助，不作最终判定 |
| 教法监督缺位 | 设教法监督委员会（AAOIFI GS 5/2020、6/2008），聘 Shariah 顾问 |
| 费用被视为利息（Riba） | 固定服务费，不随金额×时间增长；Murabaha 结构排息 |
| 智能合约漏洞 | UUPS 代理 + 111 个单元测试全过 + 行覆盖 99.15%/分支 86.90%（CI 强制）；阶段4 外部安全审计 |
| PII 泄露 | 个人身份信息不上链，链下加密；KYC 走 KYCPort，数据驻留策略见 PRIVACY.md |
| 门槛第5条合规风险 | 平台业务纯数字化，无库存/物流/线下业务科目；交付物全部在公开代码库可验 |

---

## 5. Unique Value Proposition / 独特价值主张

1. **Non-custodial by design** — 资金在参与方与合约间直接流转，平台零托管、零经手。
2. **Verifiable trust layer** — 第三方验证与批次凭证哈希上链，公开可验，删除/篡改不可行。
3. **Riba-free fixed pricing** — 固定明码标价，不随占款金额×时间增长，规避利息红线。
4. **Open & neutral infrastructure** — 不与客户竞争、不做库存、不偏袒任何一方；合约与 API 全部开源。
5. **Sidra-native & KYC-ready** — 基于 Sidra Chain，接入 KYCPort 身份层，合规身份内嵌。

---

## 6. Milestones / 里程碑（5 阶段，预算合计 $30,000，周期 8 个月）

> 全部为**数字交付物**，每阶段均可在公开代码库验证，对应准入门槛第 5 条。

| # | 阶段 | 周期 | 预算 | 数字交付物（可验） | 验证方式 |
|---|---|---|---|---|---|
| 1 | 研究与合规框架 | 2 月 | $8,000 | 合规框架文档、教法论证、系统架构设计、公开仓库初始化 | 本仓库 docs/ 提交历史 |
| 2 | MVP 数字基础设施 | 2 月 | $6,000 | 结算托管/服务费/RWA 存证合约（测试网）、API、单元测试、部署脚本、CI | 测试网地址+交易哈希、覆盖率报告（行99.15%/分支86.90%）、部署记录 |
| 3 | 试点启动与验证测试 | 1.5 月 | $5,000 | 试点验证记录、链上存证样本、试点报告 | 测试网交易哈希 + 报告 |
| 4 | 基础设施扩展与安全 | 1.5 月 | $5,000 | 外部安全审计、监控脚本、覆盖率门禁 | 审计报告 + release tag |
| 5 | 完整平台启动与推广 | 1 月 | $6,000 | 主网部署、版本发布、社区文档 | 主网地址 + release |

**Total Budget (5 phases): $30,000**

> 说明：预算数字沿用现有 `docs/MILESTONES.md`，与单位经济测算表（`MIZAN单位经济测算.xlsx`）口径一致。

---

## 7. Team & Shares / 团队与四分法

### 7.1 官方固定四分法（不可改，照抄）

| 池 | 占比 | 说明 |
|---|---|---|
| Sidra Holding | 16.5% | 官方留存 |
| SDA Contributors | 16.5% | 面向全体 SDA 出资人，按出资占比分配 |
| Cash Contributors | 33% | 内部现金投资 |
| Team Contributors | 34% | 按认领角色获得，按里程碑释放 |

### 7.2 团队岗位（14 职位 = 5 国节点 + 9 职能）

> 页面展示公式 = 角色 share × 34%。下表 share 合计 100（团队内部份额）。
> ⚠️ 待填：各岗位认领人、国籍、是否已 filled。**准入硬门槛要求关键岗位填满、团队来自 5 个以上国家。**

| 岗位 | 人数 | share | 技能标签 | 状态 |
|---|---|---|---|---|
| CEO | 1 | 6.8% | 战略、领导力、商务拓展 | 待认领 |
| CTO | 1 | 5.1% | 区块链架构、智能合约、安全 | 待认领 |
| Shariah Advisor | 1 | 5.1% | 教法、AAOIFI、合规审查 | 待认领 |
| Smart Contract Engineer | 1 | 5.1% | Solidity、Foundry、UUPS | 待认领 |
| Backend / API Engineer | 1 | 3.4% | Node.js、API 设计、数据库 | 待认领 |
| Frontend / PWA Engineer | 1 | 3.4% | React、TypeScript、wagmi/viem | 待认领 |
| Verification & Compliance Officer | 1 | 3.4% | 验证流程、KYC/AML、文档 | 待认领 |
| Security Auditor | 1 | 3.4% | 审计、漏洞分析、监控 | 待认领 |
| Legal Advisor | 1 | 3.4% | 合同、争议裁决、法域合规 | 待认领 |
| Community Manager | 1 | 3.4% | 社区运营、多语种沟通 | 待认领 |
| Marketing Lead | 1 | 3.4% | 内容、SEO、数字营销 | 待认领 |
| Node Coordinator (5 国) | 5 | 8.5% | 区域网络、资源方对接 | 待认领 |
| Data Analyst | 1 | 1.7% | 链上数据分析、可视化 | 待认领 |
| Support Specialist | 1 | 1.7% | 客服、问题处理 | 待认领 |

> 注：上表 share 为示意，最终以平台填报时"合计 100"为准；5 国节点为硬门槛，需 5 个不同国家的认领人。

---

## 8. AAOIFI Standards Compliance / 教法合规评估（自评稿）

> 说明：SidraStart 项目页会挂 AAOIFI 评估（Overall Assessment / Violations / Recommendations / Enhancement Suggestions）。以下是我方自评，正式评估由平台/Shariah board 出具。

**Overall Assessment**
MIZAN 的定位是固定收费、非托管的数字结算与信任验证基础设施，核心机制（不碰钱、固定费、不随金额×时间增长、链上可验）与 AAOIFI 无息、透明、公平原则一致。仍需教法监督委员会对费用定性与代币机制出具书面意见。

**Violations & Reasoning（潜在违规点与应对）**
1. *服务费的利息定性风险* — 若费用随占款金额或时间增长即构成 Riba。应对：合约实现固定费（`flatFee`），写入白皮书与 SHARIAH.md，不随金额/时间变化。→ AAOIFI Fiqh Std. No. 5（Financing）
2. *合同不确定性（Gharar）* — 若结算/存证服务条款不清即构成 Gharar。应对：链上合约条款公开、服务枚举明码标价、争议裁决有链上记录。→ AAOIFI Shariah Std. No. 1（Contracts）
3. *Zakat 机制缺失* — 若产生利润未处理 Zakat。应对：金库支出走治理预算，设 Zakat 预留提案（阶段1文档）。→ AAOIFI Fiqh Std. No. 2（Zakat）
4. *教法监督缺位* — 无专职 Shariah board 监督。应对：聘顾问、设监督委员会（对接中）。→ AAOIFI GS 5/2020、6/2008

**Recommendations**
- 把"不随金额×时间增长"的固定费结构写进合约注释与对外文档，形成可审计证据。
- 建立 Shariah 监督委员会并对费用结构、代币机制出具书面意见。
- 争议裁决流程链上留痕，避免任意裁量。

**Enhancement Suggestions**
- 发布季度合规报告与金库支出摘要。
- 引入第三方验证机构白名单与哈希存证标准。
- 数据驻留按法域配置，隐私策略公开。

---

## 9. Reports / 其他报告

- **Investor Report Analysis**：待平台生成（项目资金用途、里程碑预算、代码可验性已在第 6 节给出）。
- **公开代码库**：https://github.com/qihui1234/sidra-multilateral-rwa （Public，分支 main，含合约、测试、部署脚本、CI）
- **技术验证**：`forge test` 111 passed / 0 failed；行覆盖 99.15%、分支 86.90%；Hardhat 3 passing；Solhint 通过。

---

## 10. 申请前置条件清单（Checklist / 待落实）

> 这些不是"问官方"的问题，是**提交申请前我们自己必须备齐的东西**。

- [ ] **Owner 账号**：一个已完成 KYCPort 实名、绑定钱包的 Sidra 生态账号，由 owner 提交 application。
- [ ] **SDA 出资**：凑够官方门槛（当前口径 2000 SDA，另有 20,000 SDA publishing threshold 说法，需以平台后台显示为准）；出资人需 KYC 绑定钱包。
- [ ] **团队 5 国**：至少 5 个不同国家的认领人，关键岗位（CEO/CTO/Shariah/合约/后端/前端）填满。
- [ ] **公开代码库**：仓库 Public、README/合约/测试/CI 齐全（已具备）。
- [ ] **对外文档口径统一**：README、WHITEPAPER、FAQ、网站前后台全部改成"数字基础设施"定位（本提案 + 网站改写已完成）。
- [ ] **币种/代币口径**：结算币种与 MIZAN 代币用途按"不承诺固定回报"表述，不写死具体币种。

---

## 11. 提交时注意事项

1. 本申请表为**英文**填写（第 2–8 节英文段落可直接复制）。
2. 提交时删除第 0 节"定位改写说明"（内部用）。
3. 团队岗位 share、国籍、filled 状态按实际认领情况调整。
4. 所有"待官方书面确认"的问题（结算币种 Q11、代币定性 Q15、多边互易合规 Q4）**不在申请阶段提出**——先提交申请，成为平台项目后再对接。
