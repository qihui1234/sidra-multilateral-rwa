# SidraStart 项目全生命周期：投资 → 审核 → 打分 → 分配 → 结算

> 数据源：`www.sidrastart.com` 公开页面（2026-12-16 实抓，含 `/about`、项目主页、`/transparency`、`/sda-contributors`、`/members`）；Sidra 官方区块浏览器 `ledger.sidrachain.com` v2 API 同日实抓；AAOIFI / SMIIC / GSO 官方标准目录核对。
> 承接 `docs/SIDRASTART-ALLOCATION-AND-INVESTORS.md`、`docs/TOKEN-ALLOCATION-GAP-ANALYSIS.md`、`docs/TOKEN-DEPLOYMENT-TEMPLATE-FORENSICS.md`、`docs/TOKEN-HOLDER-CONCENTRATION.md`。
> 本报告为事实对照，不含估值或投资建议，不推断任何主体主观意图。

## 一、结论先行

**完整生命周期共 6 个阶段，平台公示层（审核 + 打分 + 分配公示）已跑通且高度标准化；链上结算层只有 3 个地址，没有与公示口径对应的账本。**

| 阶段 | 载体 | 可外部验证 |
|---|---|---|
| 1. 立项与结构配置 | 平台表单 | ✅ 公开可读 |
| 2. 官方审核 | 4 级 Validation Status + 5 条 Launch Requirements | ⚠️ 状态可见，判据不公开 |
| 3. 官方打分 | GSO Score（7 维）+ 三套合规报告 | ⚠️ 分数可见，**算法不可复现** |
| 4. 募集 | SDA 出资 + 120 天窗口 | ✅ 逐人可读、可验算 |
| 5. 代币部署 | ERC-20，1 亿枚一次性铸造 | ✅ 链上全公开 |
| 6. 分配结算 | 链上转账 | ❌ 与公示口径无对账环节 |

**三条决定性发现：**

1. **审核通过与实际执行脱钩**：0 团队成员、0 出资人的项目同样能拿到 `Fully Validated`（见 §3.3）。
2. **GSO 总分不可由其 7 项分类分算出**：11 个样本中简单平均只命中 2 个；三个项目的 7 项分类分**完全相同**却得到 81 / 78 / 80 三个不同总分（见 §4.3）。
3. **官方报告的标准引用存在实质错误**，且措辞高度模板化（见 §4.5）。

---

## 二、阶段 1：立项与结构配置

项目方在 SidraStart 建项目，先定结构，再填内容。

### 2.1 四池结构（平台强制，不可改）

每个项目页固定显示同一组四行：

```text
Sidra Holding: 16.5%
SDA Contributor: 16.5%
Cash Contributor: 33%
Team Contributor: 34%
```

`/about` 页对四池的官方定义（原文）：

| 池 | 官方定义原文 | 中译 |
|---|---|---|
| Sidra Holding (16.5%) | Retains stake for comprehensive services provided | 因平台提供服务而留存权益 |
| SDA Investment (16.5%) | Digital assets investment with sustainable token economy | 以 SDA 出资形成的投资份额 |
| Cash Investment (33%) | Distributed based on contribution after promotional period | 促销期结束后按出资分配 |
| Team Shares (34%) | Acquired by taking specific roles in the project | 按项目内具体岗位取得 |

### 2.2 团队结构配置（Team Roles）

平台把 Team Contributor 34% 拆成**岗位**，每个岗位有：岗位名、招聘人数（positions）、**% team share**、技能标签（skill tags）。

实抓样本（Global Logistics Network，24 个岗位全满）：

| 岗位 | 招聘 | % team share | 技能标签 |
|---|---:|---:|---|
| CEO | 1/1 Full | 6.8% | Strategy Planning / Leadership / Business Development |
| Marketing Director | 3/3 Full | 5.1% | Content Creation / Social Media / Digital Marketing |
| CTO | 1/1 Full | 4.1% | Cloud / Cybersecurity Law / Blockchain Architect |
| Customer Support Director | 6/6 Full | 3.4% | Multi-language Support / Problem-Solving / Communication |
| … | | | |
| **Total Team Share** | **24 / 24** | **100%** | |

样本 2（AI Cybersecurity Token，仅 1/12 岗位有人）：**Total Team Share 94.2%**，11 个空缺岗位。

样本 3（SIDRA INVOICE，6 人已加入）：Marketing & Community Manager 岗位 `3/3 filled`、`30% team share`，三名成员各持 **10.00% share**，加入时间 Oct 10 2026。

**关键机制**：**岗位配额 ÷ 岗位人数 = 成员实得份额**。这解释了链上观察到的"固定档位批量派发"——团队侧就是按预设档位发的，与成员实际投入无关。

### 2.3 里程碑与预算

平台强制 5 段式（部分项目 4 段），每段含：序号、名称、美元预算、周期、技能标签。

样本（Global Logistics Network）：4 段，合计 $9,000。

样本（Online Halal Financial Literacy Platform）：5 段，合计 $10,000，每段 $2,000，周期 3–4 个月。

样本（SIDRA INVOICE）：`$10,000 Budget`（固定默认值，即使 0 团队 0 出资也是 $10,000）。

### 2.4 出资方式选项

平台对 33% Cash Contributor 池提供**两种模式**：

- `Internal Investment Only`（内部投资，GLNs / GDBN / 在线教育平台等均用此模式）
- `View` / `Login to Contribute`（开放外部出资）

---

## 三、阶段 2：官方审核（Validation）

### 3.1 四级状态机

平台每个项目显示一条 Validation Status，四个状态按序点亮：

```text
Startup Validated → Online Validated → Shariah Compliant → Fully Validated
```

并显示 `Validation completed on <日期>`。

实抓状态分布：

| 项目 | 状态 | 完成日期 | 团队 | 出资 |
|---|---|---|---|---|
| Hyper-Local Sharia-Compliant Marketplace | **Fully Validated** | Oct 16 2026 | **0** | **0** |
| Online Digital Literacy & Verification | **Fully Validated** | Oct 12 2026 | **0** | **0** |
| SIDRA INVOICE | **Fully Validated** | Oct 08 2026 | 6 | 1,091.87 SDA |
| Sidrachain Index 20 | **Fully Validated** | Feb 10 2026 | 1 | 174.5 SDA |
| Online Halal Financial Literacy | Shariah Compliant | — | 0 | 0 |
| E-commerce Islamic Finance Marketplace | Shariah Compliant | — | 0 | 1.00 SDA |
| Global Logistics Network（已上线） | — | — | 24 | 2,801,180.56 SDA |

### 3.2 五条 Launch Requirements（`/about` 原文）

| # | 要求 | 原文要点 |
|---|---|---|
| 1 | **Sharia Compliant Project** | 必须遵循伊斯兰原则并**经 Sharia board 验证** |
| 2 | **Minimum 2000 SDA Required** | 截止前参与出资 ≥ 2000 SDA |
| 3 | **Team Members from 5+ Countries** | 团队须含 5 个以上不同国家成员 |
| 4 | **Complete Team Structure** | 项目经理、开发者等关键岗位必须由合格成员填满 |
| 5 | **Digital Verification Required** | 无实体产品；仅纯数字平台/软件/线上服务；交付物须可在公开仓库验证；商业模式须完全数字化且线上可追踪；进度须用透明线上工具追踪；定期 proof-of-work 更新 |

另有一条项目内门槛（`/project/f4314a75-…` 页原文）：**"Owner has to submit an application to launch the project."**

### 3.3 决定性观察：审核与执行脱钩

> **0 团队成员、0 出资人的项目，Validation Status 依然是 `Fully Validated`。**
> （Hyper-Local Marketplace：0 Team Members / 0 Contributors / Fully Validated / Validation completed Oct 16 2026）

这说明 Validation Status 评判的是**提交材料的形式完整性与自述合规性**，不是项目实际执行情况。审核结论**不对应任何链上可验证的事实**。

---

## 四、阶段 3：官方打分与合规评审

每个项目页固定挂 **4 份报告**（`## Reports` 区）：

### 4.1 Report 1 — Investor Report Analysis（投资分析报告）

结构固定：

```text
Overall Assessment
Opportunity Score                    → Score 75/100
Project Classification               → 标签集（如 Logistics / Technology / Global Market）
Market Opportunity → Market Potential → xx/100
Financial Analysis                  → Projected ROI / Breakeven Point / Funding Required
Risk Assessment                     → 每项：Description + Mitigation Strategy
Resource Requirements                → logistics / human resources / financial resources / raw materials / technology
Legal Considerations                 → Required Licenses + Regulatory Compliance
Competitive Landscape
Scalability → Scalability Potential  → xx/100
Exit Strategies
Recommendations
```

GLNs 实测值：Opportunity Score **75/100**、Market Potential **70/100**、Scalability **80/100**、ROI / Breakeven / Funding Required 全部 **N/A**。

Project for Global Poverty Alleviation 实测值：Opportunity Score **78/100**、Market Potential **85/100**、Scalability **90/100**、ROI 15% over 5 years、Breakeven Year 3、Funding $500,000。

### 4.2 Report 2 — AAOIFI Standards Compliance

```text
Overall Assessment
Violations                           → 每条：违规描述 + Reasoning + Standard Reference
Recommendations
Enhancement Suggestions
```

GLNs 实测：识别出 2 项违规（潜在 riba / 保险、网络安全与数据保护），并引用 AAOIFI FAS 1、GSIFI 6、GOV 5、GP 7。

部分项目还给出**合规结论状态**，如 Ethical Digital Savings 平台的结论是 **"Conditional Conformity – Pending Remediation"**（有条件合规，待整改）。

### 4.3 Report 3 — GSO Standards Compliance（7 维打分）

GSO = **GCC Standardization Organization**（海合会标准化组织），2001 年由 GCC 最高理事会决议设立，2004 年运作，总部沙特利雅得，成员为阿联酋、巴林、沙特、阿曼、卡塔尔、科威特（2010 年加入也门）。**GSO 是真实的标准机构**，其公开产品是 GSO 05 / GSO 1931 / GSO 3000:2025（GSAS 绿色建筑评估体系）等标准与合格评定方案。

但**平台使用的这套 7 维评分不是 GSO 的官方评分产品**——GSO 官网无此评分体系。平台把它挂在 GSO 名下。

**7 个 Assessment Categories（固定）**：

| # | 维度 | 中译 |
|---:|---|---|
| 1 | Market Opportunity | 市场机会 |
| 2 | Innovation Level | 创新水平 |
| 3 | Social Impact | 社会影响 |
| 4 | Scalability | 可扩展性 |
| 5 | Sustainability | 可持续性 |
| 6 | Global Relevance | 全球相关性 |
| 7 | Technological Feasibility | 技术可行性 |

#### 标尺不统一（实测）

同一套维度，**两种标尺并存**：

| 项目 | GSO 总分 | Market | Innov | Social | Scale | Sustain | Global | Tech | 标尺 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Islamic Micro-Investing | 81.00 | 85 | 75 | 90 | 80 | 70 | 85 | 80 | /100 |
| AFRICA MINERALS | 78.00 | 80 | 85 | 90 | 75 | 80 | 85 | 70 | /100 |
| Innovative Real Estate | 78.00 | 85 | 80 | 78 | 82 | 75 | 77 | 74 | /100 |
| Revolutionizing Global Logistics | 75.00 | 80 | 75 | 70 | 78 | 74 | 82 | 70 | /100 |
| Global Shariah Ecosystem | 80.00 | 85 | 80 | 90 | 75 | 80 | 85 | 70 | /100 |
| Online Ethical Knowledge | 77.00 | 85 | 78 | 82 | 74 | 70 | 76 | 71 | /100 |
| Decentralized Agribusiness | 75.00 | 80 | 85 | 75 | 65 | 70 | 80 | 60 | /100 |
| Online Car Rental | 74.00 | 75 | 80 | 85 | 70 | 65 | 75 | 60 | /100 |
| AI-Powered Online Learning | 78.00 | 8 | 7 | 9 | 7 | 6 | 8 | 7 | **/10** |
| AI Cybersecurity Token | 78.00 | 8 | 7 | 9 | 7 | 6 | 8 | 7 | **/10** |
| **Global Logistics Network (GLNs)** | **77.00** | **8** | **7** | **6** | **7** | **6** | **8** | **8** | **/10** |

#### 总分不可由分类分算出（可复现的证伪）

用上表 11 个样本做穷举检验（脚本 `gso_fit.py`，纯 Python 最小二乘 + 约束权重和为 1）：

| 候选口径 | 命中数 |
|---|---:|
| 7 项算术平均（四舍五入） | **2 / 11** |
| 7 项中位数 | 4 / 11 |
| 最高项 | 0 / 11 |
| 最低项 | 0 / 11 |
| 固定权重最小二乘最优拟合 | RMSE **2.109**，最大残差 **4.64**，平均残差 **1.63** |

**决定性反例**：三个项目的 7 项分类分**多重集完全相同**（{70, 75, 80, 80, 85, 85, 90}），GSO 总分却各不相同：

| 项目 | 7 项分类分（多重集） | GSO 总分 |
|---|---|---:|
| Islamic Micro-Investing | {70,75,80,80,85,85,90} | **81** |
| Global Shariah Ecosystem | {70,75,80,80,85,85,90} | **80** |
| AFRICA MINERALS RESOURCES | {70,75,80,80,85,85,90} | **78** |

> **算术输入完全一致，总分相差 3 分 → GSO 总分不是这 7 项分类分的函数。**
> 它是独立生成的另一个值（很可能是评审模型的自由输出），权重既不公开、也不存在。

**这意味着官方打分对出资人是不可复算的**：投资者看到 77 分，无法验证这个 77 是怎么来的。

### 4.4 Report 4 — SMIIC Standards Compliance

SMIIC = **Standards and Metrology Institute for Islamic Countries**（伊斯兰国家标准与计量研究院），2010 年在 OIC（伊斯兰合作组织）框架下设立，总部土耳其伊斯坦布尔，57 个 OIC 成员国。公开产品是 OIC/SMIIC 标准系列。

平台用法与 AAOIFI 报告同构：Overall Assessment + Violations（每条含 Reasoning + Related Standards）+ Recommendations + Enhancement Suggestions，并可给出合规结论状态。

### 4.5 官方报告的标准引用存在实质错误

逐条核对（对照 AAOIFI 官方标准目录 aaoifi.com 与 SMIIC 官方目录 smiic.org/all-projects）：

| 平台报告中的引用 | 实际情况 | 判定 |
|---|---|---|
| `AAOIFI Fiqh Standards No. 2: Zakat`（天课） | AAOIFI **SS(35) 才是 Zakah**；**SS(2) 是 "Debit Card, Charge Card and Credit Card"** | ❌ 编号张冠李戴 |
| `SMIIC 1:2020: Guidelines for establishing a transparent mineral supply chain` | **OIC/SMIIC 1:2019 实际标题是 "General Requirements for Halal Food"**（清真食品通用要求），无"矿产供应链"标准，且年份为 2019 | ❌ 标题虚构 + 年份错 |
| `SMIIC 3:2018: General Guidelines on Halal Food` | **OIC/SMIIC 3:2019 是 "CA-Requirements for Halal Accreditation Bodies"**；清真食品通则是 SMIIC 1 | ❌ 编号错 |
| `SMIIC 4:2018: General Guidelines on Halal Food` | **OIC/SMIIC 4:2018 实际是 "Halal Cosmetics - General Requirements"**（清真化妆品） | ❌ 标题错 |
| `GCC Standard 12345: Local Economic Empowerment in Resource Sectors` | GSO 标准编号形如 GSO 05 / GSO 1931 / GSO 3000；**不存在 "GCC Standard 12345"** | ❌ 占位符式虚构 |
| `GSO Fair Competition & Non-Discrimination Guideline, Section 3.2` | GSO 官网无此文件（其 Guidelines and Policies 目录不含该项） | ❌ 无法核实 |
| `SMIIC 12:2021: Islamic Financial Services - Code of Conduct` | SMIIC 目录未列 12:2021 | ⚠️ 未列 |
| `SMIIC 39:2021: Environmentally Conscious Design` | SMIIC 39 是电子电气产品环境友好设计，**与物流项目的环境关切不构成直接对应** | ⚠️ 语义错配 |
| `AAOIFI FAS 1` / `GOV 5` / `GSIFI 6` / `GP 7` | 均为 AAOIFI 真实存在的标准族 | ✅ 属实 |

**部分引用正确、部分引用错误，且错误方式高度模板化**（把清真食品/化妆品标准套到物流、矿业项目上），配合全部报告统一的段落骨架与措辞（Overall Assessment / Violations / Reasoning / Recommendations / Enhancement Suggestions / DISCLAIMER），**强烈指向这些报告由模板化自动生成，而非人工评审产出**。

### 4.6 DISCLAIMER（平台自带原文）

> These reports are for informational purposes only. They may contain errors and are subject to change. We do not guarantee the accuracy, completeness, or reliability of any information presented. Users must independently verify all information before making any decisions. … Do your own research (DYOR) before making any investment decisions. Investments carry high risk. You could lose all your invested capital, and the value could go to zero.

平台自己声明了"可能含错误、不保证准确性、须自行核实"。

---

## 五、阶段 4：募集（投资）

### 5.1 时间线

`/transparency` 页给出四个时间点：

| 字段 | 样本值 |
|---|---|
| Project Published | Oct 16 2026 |
| Validation Completed | Oct 16 2026 |
| **Expiration Date** | **Feb 13 2027** |
| Last updated（实时更新声明） | 10/31/2026 |

多个样本交叉验证：Published Oct 08 → Expiration Feb 05；Published Oct 12 → Expiration Feb 09；Published Feb 10 2026 → Expiration Jun 10 2026。

> **募集窗口统一为 120 天（Published + ~4 个月）。**

### 5.2 出资与公示份额

- 出资形式：SDA（平台链上原生币）
- 出资人身份：100% KYC 实名（`/about` 原文 "100% KYC verified users / Real humans, no bots"）
- 公示份额公式（13 条独立记录精确验证）：

```text
Estimated Share = (个人投入 SDA ÷ 项目总 SDA 出资额) × 16.5%
```

- 用词为 **"Estimated"**，因为募集期内总出资额仍在变动，份额随之重算
- 出资榜页 `/sda-contributors` 逐人显示：用户名、投入 SDA、Estimated Share、加入日期
- `/members` 页显示团队成员份额：`X.XX% share` + `Joined <日期>`
- `/transparency` 页显示 Top Contributors 名单及各自份额

---

## 六、阶段 5：代币部署

GLNs 项目页实测：

| 字段 | 值 |
|---|---|
| Published on | August 25 2024 |
| **Launched on** | **February 12 2025** |
| Token Symbol | GLNs |
| Contract Address | `0xE1a8…81B4` |
| Created Date | Feb 12 2025 |
| 状态 | ERC-20 Token **Active** |

链上实测（见 `docs/TOKEN-DEPLOYMENT-TEMPLATE-FORENSICS.md`）：

- **85/85 个已上线代币字节码完全相同**（SHA256 前缀 `83381db8b3f87e69`）
- 部署时由零地址一次性铸造 **1 亿枚** 给部署者
- 合约能力仅 ERC-20 + Ownable + Pausable + **无上限 `mint(address,uint256)`**
- **无 cap、无 vesting、无 contribute/stake/claim/allocate、无分配账本**

> **注意时序**：GLNs 从 Published（2024-08-25）到 Launched（2025-02-12）间隔近 6 个月，跨越 120 天募集窗口。代币在募集结束后才部署。

---

## 七、阶段 6：分配结算（链上）

见 `docs/SIDRASTART-ALLOCATION-AND-INVESTORS.md` 与 `docs/TOKEN-ALLOCATION-GAP-ANALYSIS.md` 详述，此处只列骨架：

| 池 | 公示口径 | 链上实测 |
|---|---|---|
| Sidra Holding 16.5% | 平台服务对价 | 并入部署者钱包 |
| SDA Contributors 16.5% | 按 SDA 投入占比线性分配 | GDBN 实证：663 名出资人 **0 人到账**；GLNs 散户部分仅 6.75%，**装不下应得份额的 41%** |
| Cash Contributors 33% | 促销期后按出资分配 | 两个固定 EOA 归集（23% + 10%），整块未分 |
| Team 34% | 按岗位、按里程碑释放 | 岗位配额已公示，**链上无 vesting 载体**；且实测发放形态为固定档位批量派发 |

零分发项目的链上结构精确为 `67,000,000 / 23,000,000 / 10,000,000`（SQS / EMI / GDBN 三项目一致）：

```text
67% = Sidra Holding 16.5% + SDA Contributors 16.5% + Team 34%   → 部署者一个钱包
33% = Cash Contributors                                          → 归集 A 23% + 归集 B 10%
```

---

## 八、完整生命周期总图

```text
【1 立项】项目方建项目 → 定四池结构 → 拆岗位配额 → 填里程碑预算
              ↓
【2 审核】提交材料 → Sharia board 验证 + 5 条 Launch Requirements 校验
              → Validation Status 四级：Startup → Online → Shariah → Fully
              ⚠️ 0 成员 0 出资也可 Fully Validated
              ↓
【3 打分】4 份报告：Investor Report（Opportunity/100）
                        AAOIFI Compliance（Violations + 标准引用）
                        GSO Compliance（7 维 + 总分）⚠️ 总分不可复算
                        SMIIC Compliance（Violations + 标准引用）
              ↓
【4 募集】Published → 120 天窗口 → 用户投 SDA（KYC）
              → 实时公示 Estimated Share = 投入占比 × 16.5%
              ↓
【5 部署】窗口结束 → 部署 ERC-20 → 一次性铸造 1 亿 → 67/23/10 三块
              ↓
【6 结算】SDA 出资人：公示份额 ↛ 链上到账（离散档位替代连续占比）
              Cash：两个固定 EOA 整块持有
              Team：岗位配额公示，链上无 vesting
              → 无任何对账环节
```

---

## 九、这条链对 MIZAN 的意义

### 9.1 可以直接沿用的（生态已跑通）

| 环节 | MIZAN 应对 |
|---|---|
| 四池结构 | 与生态完全一致，公示页保留同名四行 |
| 份额公式 | 必须公示 `Estimated Share = 投入占比 × 16.5%`，逐人可算 |
| 审核门槛 | 满足 5 条 Launch Requirements（2000 SDA / 5+ 国团队 / 岗位齐备 / 纯数字 / 公开仓库可验证） |
| 募集窗口 | 120 天 |
| 打分维度 | 可沿用 GSO 7 维（Market / Innovation / Social Impact / Scalability / Sustainability / Global Relevance / Tech Feasibility）+ Investor Report 结构 |

### 9.2 必须自己扛下来的（生态缺的四件事）

1. **评分必须可复算。** 生态的 GSO 总分不是分类分的函数（三个项目分类分完全相同、总分 81/80/78），出资人无法验算。MIZAN 若沿用 7 维，**必须公开权重公式并保证总分 = 分类分的确定函数**，让任何人拿 7 个分数能重算出总分。
2. **报告必须人工可核。** 生态的 AAOIFI / SMIIC 报告存在标准编号张冠李戴（SS(2) 被写成 Zakat、SMIIC 1 被写成矿产供应链标准、"GCC Standard 12345"）、套用错位（清真化妆品标准用于物流项目）、占位符式虚构。MIZAN 的合规结论必须**逐条引用可核的标准编号与真实条款**，否则就是"看起来像评审"。
3. **审核必须与执行挂钩。** 生态 0 成员 0 出资也可 `Fully Validated`。MIZAN 应把 Validation Status 与**链上可验证事实**绑定：出资额 ≥ 2000 SDA、团队 5+ 国且在链上可查、每个里程碑的 proof-of-work 有公开仓库哈希、`docs/AUDIT.md` 第三方验证上链存证。
4. **分配必须有对账环节。** 生态公示是算术、链上结算走另一套，中间无校验。MIZAN 必须让**链上实到账 = 公示 Estimated Share**，且出资人能自行验算。

### 9.3 验收标准（可直接执行）

| 检查 | 通过条件 | 生态现状 |
|---|---|---|
| 分配连续性 | 全池持币地址余额排序后，**无大量完全相同的聚类** | ❌ HGM 尾部 33.3% 余额全等 |
| 到账覆盖率 | SDA 出资人实收 ≥ 应得 95% | ❌ GDBN 为 0 |
| 份额可复算 | 每人到账 = 公示 Estimated Share，误差 < 1 wei | ❌ 无对账 |
| 总量封顶 | 合约有 `cap`，增发权限与 vesting 解耦 | ❌ 无上限 mint |
| 评分可复算 | 总分 = 分类分的公开确定函数 | ❌ 分类分相同、总分差 3 分 |
| 标准引用可核 | 每条引用可对照官方目录 | ❌ 至少 6 条编号/标题错误 |

---

## 十、边界

- 平台页面为 2026-12-16 抓取的公开内容。`Estimated Share` 随募集进度实时重算，历史快照不可回溯。
- 报告生成日期不公开（只显示 `Last updated`），本报告只判定其**内部一致性与引用可核性**，不推断具体生成方式。
- GSO / SMIIC / AAOIFI 标准目录核对依据为各自官网公开目录（aaoifi.com/shariah-standards-3、smiic.org/all-projects、gso.org.sa）。GSO 的 "Fair Competition" 指南经检索未见公开文件，记为"无法核实"而非"不存在"。
- GSO 总分的不可复算结论基于 11 个样本（2 个 /100 标尺 + 3 个 /10 标尺组）。样本量有限，但**反例（分类分多重集相同、总分不同）是逻辑决定性的**，不依赖样本量。
- 平台 `/projects` 列表页的排序/筛选（Newest / Oldest / Trending / Filter: Launchable / Launched / Hiring）说明平台未把 GSO 分数用作公开排序维度。
- 链上数据为同一日快照，会随转账变化。
- 本报告为事实对照，不评价任何项目方意图，不构成投资建议。
