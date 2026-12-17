# SidraStart 提交准备清单

> **内部工作文档，不推送公开仓库。** 依据 2026-12-07 抓取的 `sidrastart.com/about` 官方要求，以及真实上线项目页 ForestLand Network（FLND）的字段结构，对照本地仓库现状整理。
> 用途：随时准备向 SidraStart 提交申请时逐项打勾。

---

## 一、官方 5 条硬门槛：现状对照

| # | 官方要求（原文要点） | 本地现状 | 缺口 / 落实时机 |
|---|---|---|---|
| 1 | **Sharia Compliant Project** — "verified by our Sharia board" | 提案第 8 节有 AAOIFI 自评稿；`docs/SHARIAH.md` 已按 AAOIFI 口径写 | 自评稿是我们自己写的，**不等于官方 board 背书**。按平台流程 board 审核在提交后进行，我们不主动跑去问（沿用既定口径） |
| 2 | **Minimum 2000 SDA** — 截止日前参与者贡献至少 2000 SDA | 未落实 | 上线后招募 KYC 出资人时凑够。**当前不预设、不代填** |
| 3 | **Team Members from 5+ Countries** | 提案第 7.2 节规划了 5 国区域代表岗 | 只有规划岗，无实名。招募认领后按真实国籍填报 |
| 4 | **Complete Team Structure** — "All key team positions must be filled" | 提案规划 14 类岗位 / 18 人，share 合计 100% | 表单上的 `filled` 状态目前是 0/N。招募认领完成后才能填 Full |
| 5 | **Digital Verification Required** — 纯数字、公开仓库可验、链上可验、定期 proof-of-work | ✅ 已满足：仓库 Public、合约+测试+CI 齐全、140 tests 通过、文档口径统一 | 后续按里程碑补 proof-of-work 更新（见第四节） |

> 判断：**第 5 条我们已经过关，第 1 条等平台审核，第 2–4 条卡在"上线后招募"——这三项目前不是文档问题，是人到位的问题。** 这也是为什么现在能做的是"把材料备到随时可交"。

---

## 二、申请表单内容字段：提案已覆盖

真实项目页（FLND）展示的字段，对照我们的提案章节。**英文段落可直接复制到表单**（提案第 11 节已注明）。

| 项目页字段 | 我们的落点 | 状态 |
|---|---|---|
| Project Name | 提案第 1 节 | ✅ 已写 |
| Description | 提案第 2 节 | ✅ 中英双语，含 3C 场景句 |
| Problem | 提案第 3 节 | ✅ 中英双语 |
| Risks | 提案第 4 节 | ✅ **5 类风险**，与 UVP 五条主张一一对位 |
| Unique Value Proposition | 提案第 5 节 | ✅ 5 条，每条消解一类风险 + 用户收益 |
| Milestones（5 阶段：名称/预算/描述/周期/技能标签） | 提案第 6 节 + `docs/MILESTONES.md` | ✅ $22,500 / 8 个月，五阶段齐全 |
| Team 四分法（16.5/16.5/33/34） | 提案第 7.1 节 | ✅ 官方固定值，照抄 |
| Team Roles（岗位名 / filled 状态 / share% / 技能标签） | 提案第 7.2 节 | ⚠️ 结构与 share 已备，filled 状态待招募 |
| AAOIFI Standards Compliance | 提案第 8 节 | ⚠️ 自评稿已写，语气为 "significant potential" |

**表单字段本身没有硬缺口。** 唯一要注意：项目页还有"标签/分类"字段（FLND 上是 Blockchain Technology / Islamic Finance 等），提案里没单列。建议提交时填：

> `On-Chain Settlement` · `Trust Verification` · `Digital Infrastructure` · `Islamic Finance` · `B2B Services`

（不写实物/库存/物流类标签，维持数字基础设施口径。）

---

## 三、Reports 板块：归属要先分清

FLND 项目页 Reports 下有三块：

| 板块 | 我们有没有 | 归属判断 |
|---|---|---|
| **AAOIFI Standards Compliance** | 有自评稿（提案第 8 节） | 我们提供初稿，平台/board 终审 |
| **Investor Report Analysis**（Opportunity Score、Market Potential、Projected ROI、Breakeven Point、Funding Required、Risk Assessment） | ❌ 没有 | 从 FLND 的打分（78/100、85/100）看，**像平台生成的评估报告**，不是申请人手填。我们准备了测算表 `MIZAN单位经济测算.xlsx`（盈亏平衡点、成本结构）作为底稿即可 |
| **GSO Standards Compliance**（Market Opportunity 打分） | ❌ 没有 | 同上，平台生成，无需准备 |

> 这两块**不建议自己编一份交上去**——按既定口径，不在申请阶段替平台做它的评估。底稿（测算表）备着，真要填时用它。

---

## 四、证明材料与可验证链接：三个占位要补

提交表单时会贴公开链接，这几个文件现在是"待填"状态，是**实打实的缺口**：

| 材料 | 本地文件 | 状态 | 补齐时机 |
|---|---|---|---|
| 公开代码库 | `github.com/qihui1234/sidra-multilateral-rwa` | ✅ 已 Public，线上可验 | — |
| 测试/覆盖率证据 | `forge test` 140 passed；行 97.78% / 分支 83.74% | ✅ 可验 | — |
| **测试网部署记录** | `contracts/DEPLOYMENTS.md`、`deployments/latest.json` | ❌ 全"待填"，无真实 Sidra 测试网地址/交易哈希 | 拿到测试网 RPC + 私钥后部署并回填（里程碑 2） |
| **安全审计报告** | `docs/AUDIT.md` | ❌ 三个合约全"未审计" | 里程碑 4 外部审计后补 |
| **第三方验证存证哈希** | `docs/AUDIT.md` | ❌ 占位 | 里程碑 3 试点验证后补 |

> 这三项不是提交申请的硬性前置（FLND 项目页也没展示审计报告链接），但**是第 5 条"定期 proof-of-work"的料**。没有它们，上线后没法持续交作业。建议按里程碑推进，不急着现在造。

---

## 五、提交当天动作清单

> **与台本的关系**：本节是提交动作的简版速览。**逐项核对以 `docs/SidraStart填表内容清单-中英对照.md` 第十二节「提交台本」为准**——那里把 20 项分为 🟢内容已定稿 / 🟡现场动作 / 🔴阻塞不可勾三态，并写明"勾 = 现场逐字核对通过，提前勾是自欺"。本节下方勾选框同样是现场用的，不要提前勾。

**材料侧**
- [ ] 删除提案第 0 节"定位改写说明"（内部用，不能给审核方看）
- [ ] 复制提案第 2–8 节英文段落进表单
- [ ] 填项目名称 + 5 个标签
- [ ] 贴公开仓库链接
- [ ] 核对预算 $22,500 与 `MILESTONES.md`、测算表一致

**账号 / 实名侧（上线后招募认领时落实）**
- [ ] owner 账号：完成 KYCPort 实名、绑定钱包，由 owner 提交 application
- [ ] SDA 出资：按平台后台门槛（当前口径 2000 SDA）由 KYC 出资人完成
- [ ] 团队 5 国：招募至少 5 个不同国家的认领人
- [ ] 关键岗位（CEO/CTO/Shariah/合约/后端/前端）填真实人选，`filled` 改 Full
- [ ] 团队 share 按实际认领情况调整（当前 100% 是规划值）

**不做的事（沿用既定口径）**
- [ ] 不预设任何人名、国籍、钱包地址
- [ ] 不写"股东 / 分红 / 保本 / 升值承诺"
- [ ] 不写死结算币种
- [ ] 不在申请阶段向官方提"待确认"问题（成为平台项目后再对接）
- [ ] 代币经济设计后期再定，不在申请材料里展开

---

## 六、一句话结论

**内容材料已经备到"随时可交"——提案九项齐全、口径统一、线上三份文件已推。** 剩下的缺口全在"人到位"和"链上证据"两条线上：实名/SDA/5 国团队属于上线后招募，测试网部署/审计/存证哈希按里程碑 2–4 补。这两类不是现在写文档能解决的，**不必为了提交而临时编**。

---

*数据来源：`sidrastart.com/about`（官方 Project Launch Requirements）、`sidrastart.com/project/39d1dd61-...`（ForestLand Network 公开项目页），抓取日期 2026-12-07。*
