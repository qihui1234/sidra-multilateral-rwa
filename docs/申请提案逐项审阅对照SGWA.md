# 申请提案九项逐项审阅 · 对照 SGWA（内部商讨底稿，2026-12-07）

> 用途：把 `docs/SIDRA-START-APPLICATION.md` 的九项内容摊开，逐项和已通关的 SGWA（Sidra Gem World）对照，重点看措辞与硬伤。  
> SGWA 数据来源：SidraStart 公开项目页缓存（Description / Problem / Risks / UVP / Milestones / Team / AAOIFI 全字段）+ `sidragemworld.com` 官网。  
> **内部材料，不推送、不提交。**

---

## 先看三个必须先处理的硬伤

1. **团队 share 合计只有 57.8%，不是 100%**。逐项加：CEO 6.8 + CTO/Shariah/合约 5.1×3 = 22.1；3.4×7 = 23.8 → 45.9；Node 8.5 → 54.4；Data/Support 1.7×2 → **57.8%**。缺 42.2%。SGWA 页面明确显示 "Total Team Share 100%"，我们这个数字交上去一眼就露馅。要么把缺的份额分给实际认领人，要么删掉空挂岗位。
2. **"14 职位 = 5 国节点 + 9 职能"与表格不符**。表格实际是 14 行 = 13 个职能岗 + 1 行 Node Coordinator（5 人）= **18 人**。标题要改成"14 类岗位 / 18 人"或合并职能岗。
3. **AAOIFI 自评里写了 "Murabaha 结构排息"**——我们合约里根本没有 Murabaha 结构。审核方一问就穿帮。改成"固定服务费，无融资性交易，不涉及 Murabaha/利息结构"。

---

## 策略层面的一个反思（措辞别把自己勒太死）

SGWA 项目页原文里明明白白写着：

- Description: *"fractional ownership through **tokenization**, and real-time **supply chain tracking**"*
- Milestone 1: *"Develop the core platform with features for gemstone certification tokenization and **supply chain tracking**"*
- 团队岗位标签里有 **"Inventory Control"**、**"Ethical Supply Chain Manager"**

它照样通过。说明准入第 5 条实际审的&#x662F;**"交付物是不是数字资产、能不能在公开仓库验证、有没有线上可追踪的业务流"**，不是字面禁掉 inventory/shipping 这几个词。

我们的改法方向没错（平台不碰货、不持库存），但**把场景删得太干净了**，反而丢了真实性和叙事张力。建议：定位句保持"数字基础设施"不变，但在 Description 和 Problem 里**恢复一句场景**——"首个验证模板场景：食品/香料类贸易的参与方"——就像 SGWA 说宝石一样。SGWA 没假装自己不是宝石项目，只是把价值主张放在验证与数字护照上。

---

## 1. Description / 项目描述

**我方现状**：三段式——一句定性 + 三项数字服务（结算通道/信任存证/固定费服务层）+ 一大段否定句（不售货、不持库存、不安排物流、不做线下业务）+ 交付物可验。英文版 4 句，信息密度高。

**SGWA 写法**：一段散文——"blockchain-based platform that revolutionizes the gemstone industry by ensuring transparency, ethical sourcing, and Shariah-compliant financing... enables gemstone certification, fractional ownership through tokenization, and real-time supply chain tracking, creating a fair and accessible marketplace for miners, traders, investors, and consumers worldwide." 有行业、有受益人群、有愿景词（revolutionizes/fair/accessible）。

**差距与建议**：

- 我们**没有人**。SGWA 点名 miners/traders/investors/consumers；我们只有 "network participants""counterparties"。建议改成 "buyers, sellers, independent verifiers, and dispute resolvers across jurisdictions"。
- 我们的**否定句太多太靠前**（"does not sell / hold / arrange / conduct" 四连），审核方读起来像在自我辩护。建议压缩成一句："The platform is infrastructure only — counterparties handle the underlying goods themselves."
- 建议补一句场景："The first verification template targets small-batch food and spice trade, replicable to any category." 这是 SGWA 用宝石的方式。
- 术语 "trust-verification" 略生硬，SGWA 用 "transparent / ethical / Shariah-compliant"。可考虑标题保留 trust verification，正文多用 transparent / verifiable。

## 2. Problem / 要解决的问题

**我方现状**：四个痛点（中介托管、验证不可核、费用不透明、争议无记录）+ 一句解决方案。用了 Riba/Gharar 术语。

**SGWA 写法**：一大段因果叙事——行业不透明 → 欺诈、不信任、剥削 → 高价宝石小投资者进不来 → 缺少 Shariah 合规投资选项 → "critical need for a modern, blockchain-based solution that ensures transparency, ethical sourcing, and fair access to financing, empowering all stakeholders"。

**差距与建议**：

- SGWA 把**人的后果**写出来了（fraud, mistrust, exploitation, inaccessible to small investors）；我们只写机制缺陷。建议每条痛点后补一句"谁因此受损"。
- 我们的 Riba/Gharar 放在痛点里偏专业，建议放到 Risks 或 AAOIFI 段落，Problem 用普通商业语言。
- 结尾照 SGWA 加 "There is a critical need for..." 的收束句，语气更像申请而非技术文档。

## 3. Risks & Mitigations / 风险与应对

**我方现状**：7 行表格，每行"风险 → 应对"，含具体技术数据（117 tests、99.18%/87.06%、UUPS、KYCPort、PRIVACY.md）。

**SGWA 写法**：6 条纯短标签，无应对：Competition / Regulatory Challenges / Market Adoption / Cybersecurity Threats / Technical Challenges (Integrating blockchain with IoT) / Economic Fluctuations。

**差距与建议**：

- SGWA 的"风险"是**商业风险**，我们的是**合规与技术风险**。审核方想看的是项目方有没有商业头脑。建议**保留现有表格，但前面加 3 条 SGWA 式商业风险**：市场竞争（既有结算平台）、监管差异（多法域）、市场采用（参与方不上链）。
- "117 个单元测试""覆盖率 99.18%"这种细节放 Risks 表格里过技术了，挪到第 9 节 Reports 的技术验证即可。
- "门槛第5条合规风险"这行**必须删**——把审核规则写进自己的风险表，等于提醒对方来查。内部对照表第 0 节提交时删，这行同理。

## 4. UVP / 独特价值主张

**我方现状**：5 条，每条加粗标题 + 解释：Non-custodial by design / Verifiable trust layer / Riba-free fixed pricing / Open & neutral infrastructure / Sidra-native & KYC-ready。

**SGWA 写法**：一整段散文，反复强调 "transparent, ethical, Shariah-compliant"，用 "immutable certification, ethical sourcing, fractional ownership" 三个名词短语收口，结尾 "empower stakeholders to trade gemstones with confidence, transparency, and trust"。

**差距与建议**：

- 我们的 5 条其实很硬（尤其 non-custodial 和 Riba-free），但**全是技术属性**，没有一句"用户因此得到什么"。建议在每条后面补结果，例如 "so neither party bears counterparty custody risk"。
- 建议加一条 SGWA 式价值词："Confidence without intermediaries"——审核方吃这套措辞。
- "Sidra-native & KYC-ready" 里 KYC-ready 是未来时，如果没接 KYCPort，改成 "KYCPort-integrated identity layer (planned)" 更诚实，避免被追问。

## 5. Milestones / 5 个里程碑与 $30,000 预算

**我方现状**：5 阶段 / 8 个月 / $30,000 = 阶段1 研究合规 $8,000（2月）→ 阶段2 MVP $6,000（2月）→ 阶段3 试点 $5,000（1.5月）→ 阶段4 安全审计 $5,000（1.5月）→ 阶段5 主网推广 $6,000（1月）。每阶段列数字交付物 + 验证方式。

**SGWA 写法**：4 阶段 / 12 个月 / $9,500 = 平台开发 $3,000（3月）→ 移动 App $2,000（3月）→ 营销 $2,500（3月）→ 新市场扩张 $2,000（3月）。每阶段：一句功能描述 + 技能标签（Smart Contracts / UI/UX Design / Web Development）。**没有"验证方式"栏**。

**差距与建议**：

- **预算是我们 3 倍**（$30,000 vs $9,500），而我们是纯基础设施、没有实物。审核方大概率问"钱花在哪、谁拿工资"。建议把总额压到 $12,000–15,000 区间，或把阶段1的 $8,000（纯文档）砍到 $2,000，把大头挪到 MVP 和试点。**【老王最终决定：压到 $22,500，阶段 1 砍到 $2,000、MVP 加到 $7,000，详见文末决议表】**
- \*\*阶段1 花 $8,000 写文档\*\*，SGWA 每一阶段都在做产品。建议阶段1 改成"架构与业务规则定稿 + 仓库上线 + Shariah 框架"，预算 $2,000。
- 我们的"验证方式"栏（覆盖率、交易哈希）是**优势**，SGWA 没有——保留，这是回应第 5 条的直接证据。
- SGWA 每阶段有**技能标签**，我们阶段表里没有。平台填报界面应该有技能字段，建议补上（Smart Contracts / API Design / Security Audit / Community Building）。
- "主网部署"写进里程碑有风险——我们连结算币种都没定。改成 "Testnet-to-mainnet migration readiness" 或 "Production readiness release"，别把没把握的事写成承诺。

## 6. 四分法

**我方现状**：照抄官方——Sidra Holding 16.5% / SDA Contributors 16.5% / Cash Contributors 33% / Team Contributors 34%。

**SGWA**：完全一致，且页面显示 4,687 contributors、2,298,948.40 SDA。

**结论**：这块**不用改**，照抄正确。注意 SDA 那 16.5% 是给全体出资人的，不是给某一个人；我们还没人出资，这栏现在是空的——提交前要有 2,000 SDA 的真实出资记录。

## 7. 团队 14 岗位

**我方现状**：14 行岗位表，share 示意，全部"待认领"；Node Coordinator 5 国一行 5 人；合计 57.8%（见硬伤 1、2）。

**SGWA**：43 人 / 43 岗全满，岗位标签是技能 + 业务混合：BRAND AMBASSADOR 10/10、CUSTOMER SUPPORT DIRECTOR 8/8、Director General 8/8、CTO 2/2、CEO 1/1 6.8%、GEOLOGIST DIRECTOR 1/1、MARKETING OFFICER 2/2、Operating Officer 3/3。**关键岗位全部 filled，团队来自多国**。

**差距与建议**：

- **最大硬伤是"全部待认领"**。准入第 4 条要求关键岗位填满。我们至少要先把 CEO/CTO/Shariah Advisor/合约/后端/前端 6 个岗位填上真实人名和国籍，5 国节点找齐 5 个人。
- **岗位命名太"工程团队"**，SGWA 有地质学家、品牌大使、客服总监这种业务角色。建议加 2–3 个业务向岗位（Regional Ecosystem Lead、Halal Supply Chain Liaison 之类，注意措辞是"参与方对接"不是"我们管物流"）。
- CEO share 6.8% 和 SGWA 一致，说明我们抄的是模板；但 57.8% 合计说明我们没抄完整。**先把 100% 凑齐再用真实人名填。**
- "Node Coordinator (5 国)" 叫法可能被理解成节点运营商，建议改 "Regional Representatives (5 countries)"，更贴"团队来自 5 国"的原意。

## 8. AAOIFI 自评

**我方现状（2026-12-16 已更新）**：Overall Assessment + **3 条** Violations（合同不确定性与费用定性→已落地、教法监督缺位→已立项、验证机构白名单→架构已设计）+ 3 条 Recommendations + 3 条 Enhancement Suggestions，引用已全部更正为 **SS(31) / SS(32) / SS(35) / GS(1) / GS(5)**（原引用的 Fiqh Std 5/2/1、GS 5/2020、6/2008 均有编号错误，已改）。

**SGWA 写法**（平台生成）：Overall Assessment: *"The Sidra Gem World project has significant potential for Shariah compliance;"* 后接 Violations（带 standard 编号）+ Recommendations + Enhancement Suggestions。**措辞留余地，不下定论**。

**差距与建议**：

- 我们的 Overall Assessment 写"与 AAOIFI 原则一致"——**太满**。SGWA 用 "has significant potential for Shariah compliance"，给自己留余地。建议改成 "MIZAN demonstrates significant potential for Shariah compliance, subject to review by a qualified Shariah board"。
- "Murabaha 结构排息"必删（见硬伤 3）。
- Zakat 机制缺失被我们自己列为 Violation，会招追问。SGWA 没提 Zakat。建议降级到 Enhancement Suggestions："Establish a Zakat reserve policy once distributable profits arise"。
- 引用 AAOIFI 标准编号是**加分项**（比 SGWA 细），保留，但要确认编号对应正确 —— ✅ **已核对完成（2026-12-16，对照 AAOIFI 官方 SS 1–61 全目录）**，原写法全部有误，已更正：
  | 原写法 | 实际 | 已改为 |
  |---|---|---|
  | `Shariah Std. No. 2（Riba）` | SS(2) = Debit Card, Charge Card and Credit Card | **SS(31) Controls on Gharar** + **SS(32) Arbitration** |
  | `Shariah Std. No. 1（Contracts）` | SS(1) = Trading in Currencies | **SS(31)** |
  | `Shariah Std. No. 13 教法委员会` | SS(13) = Mudarabah | **GS(1) + GS(5)** |
  | `Fiqh Std. No. 2（Zakat）` | Fiqh 编号表官方未公开，无法核验 | **SS(35) Zakah** |
  | `Fiqh Std. No. 5（Financing）` | 同上 | 合并入 SS(31)/SS(35) 条目 |
  | `GS 5/2020、6/2008` | GS(5) = Independence of Sharia Supervisory Board（方向对，年份未核实） | **GS(1) + GS(5)，去掉年份** |

  注：GS(6) 标题未在官方目录核实到，故材料中不再引用。生态报告普遍把 Fiqh 编号与 SS 编号混用，**不要跟着这个错误走**——生态项目自己就有至少 6 处编号错误（见 `docs/SIDRASTART-LIFECYCLE-REVIEW-SCORING.md` §4.5）。
- 明确标注这是**自评草稿**，正式评估由平台/Shariah board 出具——第 8 节开头已有说明，保留。
- **Violations 条数已从 6 条压到 3 条**：只保留已有机制或已立项方案的事项（Gharar+费用定性→已落地、教法监督→已立项、白名单→架构已设计），移除"托管资金生息定性""代币 Maisir"等尚未被问及的自曝项。生态项目的 Violations 段由平台生成、普遍 2–3 条，主动写满等于引导审核员逐条坐实。

## 9. 附带：Reports / 技术验证

我方第 9 节写 `forge test` 117 passed、行覆盖 99.18%/分支 87.06%、Hardhat 3 passing、Solhint 通过。SGWA 没有这一节（项目页 Reports 只有 AAOIFI）。**这是我们的差异化优势**——把第 3 节风险表里的技术数字挪到这里，形成"数字交付物可验证"的硬证据，正对着准入第 5 条。

---

## 老王已拍板（2026-12-07 12:04）与落地情况

| 议题 | 决定 | 落地 |
|---|---|---|
| 预算 | 压缩至 **$22,500 / 8 个月**（落在 2.2–2.3 万区间） | 提案第 6 节、MILESTONES.md、测算表参数与成本侧已同步；阶段分配改为 $2,000 / $7,000 / $4,500 / $5,000 / $4,000（阶段 1 压缩、MVP 加码） |
| 场景措辞 | Description/Problem 恢复场景句，**"香料/食品"改为"3C 产品和实用好物"** | 中英文均已写入："first verification template targets 3C products and everyday practical goods — a replicable model for any category" |
| 岗位 | **按 14 类全部设满**（13 类职能 + 1 类区域代表 5 人 = 18 人） | share 重排至合计 100%；状态改为"规划岗位 / 上线后认领"——按老王 12:09 决定，实名信息留到项目上线后招募，不在准备期预设 |
| AAOIFI 语气 | 改成 SGWA 式 **"significant potential"**（留余地） | Overall Assessment 改为 "demonstrates significant potential for Shariah compliance, subject to review by a qualified Shariah board"；Zakat 从 Violations 降级到 Enhancement Suggestions；Murabaha 表述删除 |

**12:09 补充决定（老王）**：18 人的真实姓名/国籍、SDA 出资人、owner 实名钱包**现在都不用考虑**——项目推上去之后才招募这些人。提案第 1、7.2、10、11 节已按此口径改写：岗位表只展示规划与结构，实名类事项统一归入"上线后招募与认领时落实"。
