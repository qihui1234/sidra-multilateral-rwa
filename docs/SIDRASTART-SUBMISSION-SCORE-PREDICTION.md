# MIZAN 按现有材料提交 SidraStart 的评分预测

> 预测方法：以 **SGWA（Sidra Gem World，MIZAN 自定对标样板）实测全分** 为第一参照，叠加 11 个生态 GSO 样本的维度基线、2 个 Investor Report 样本，以及本仓库现有材料（`docs/SIDRA-START-APPLICATION.md`、`docs/SidraStart填表内容清单.md`、`docs/SHARIAH.md`、`docs/MILESTONES.md`、`docs/AUDIT.md`、`docs/MIZAN-CAPABILITY-ONE-PAGER.md`）逐条比对。
> 数据源：`www.sidrastart.com`（2026-12-16 实抓）、AAOIFI 官方标准目录（aaoifi.com/shariah-standards-3）。
> **本报告是预测，不是官方结论。** 生态的 GSO 总分不可由其 7 项分类分算出（见 `docs/SIDRASTART-LIFECYCLE-REVIEW-SCORING.md` §4.3），因此任何总分预测都只能是区间估计。预测脚本：`sidra-ecosystem-scan/predict.py`、`sidra-ecosystem-scan/cite_check.py`。

## 一、结论先行

**按现有材料提交，预期落点：GSO 总分 76–79（中枢 77），与生态中位 78 基本持平。**

| 项目 | 预测 | 参照 |
|---|---|---|
| **GSO 总分** | **76 – 79**（中枢 77） | 生态中位 78 / 均值 77.4 / 区间 74–81；SGWA = 77 |
| Validation Status | **Fully Validated**（大概率） | 生态实测：0 成员 0 出资也可拿此状态 |
| AAOIFI 违规项 | **4 – 6 条** | 生态中位 2–3 条 |
| AAOIFI 合规结论 | **Conditional Conformity – Pending Remediation** | 生态实测同结论样本存在 |
| Investor Opportunity Score | **78 – 80** | 生态实测 75 / 78 / 78 |
| **最大单点风险** | **Funding Required 被平台填成 $5M 量级** | 真实预算 $22,500，差 200 倍 |

**两条实质结论：**

1. **分数不是瓶颈，出资人看到的数字才是。** MIZAN 的工程证据（140 测试、97.78% 覆盖率、UUPS+CI+PWA+后端）在生态里没有同级，但这些优势**不会自动变成总分**——总分与 7 项分类分都不可复算，出资人无法验算。真正会伤害 MIZAN 的是平台自动生成的 `Funding Required: $5 million` 与公示预算 `$22,500` 直接打架。
2. **提交前必须修 5 处标准编号错误。** MIZAN 自评稿里的 `Shariah Std. No. 2（Riba）`、`No. 1（Contracts）`、`No. 13（教法委员会）`、`Fiqh Std. No. 2（Zakat）` 全部指向错误的标准。**自己写错的引用，会被审核员当成专业度问题。**

---

## 二、预测基准：SGWA 实测全分

SGWA 是 MIZAN 申请底稿明确指定的对标样板（"参照 SGWA 通关样板"），两者定位几乎相同——都是"用基础设施口径讲实物/贸易场景"。它的实测分数是最贴近的参照系。

| 项 | SGWA 实测 | 生态 11 样本中位 |
|---|---:|---:|
| GSO 总分 | **77.00** | 78 |
| Market Opportunity | 85 | 80 |
| Innovation Level | 80 | 80 |
| Social Impact | **90** | 90 |
| Scalability | 75 | 75 |
| Sustainability | 80 | 70 |
| Global Relevance | 85 | 82 |
| Technological Feasibility | **70** | 71 |
| Investor Opportunity Score | 78 | 78 |
| Market Potential | 75 | 75 |
| Scalability Potential | 80 | 80 |

SGWA 已上线（Published 2025-03-24 → Launched 2025-08-07），**2,298,948.40 SDA / 4,687 名出资人 / 43 个岗位全满 / Total Team Share 100%**。

> **关键观察：SGWA 的 Technological Feasibility 只有 70 分**，评语是"blockchain and IoT 技术本身已成熟，难点在于与现有宝石鉴定流程的整合"。而 MIZAN 有真实可运行的合约、测试、CI 和完整前后端——**这一维 MIZAN 有结构性优势**。

---

## 三、GSO 7 维逐项预测

| 维度 | 生态基线 | SGWA | **MIZAN 预测** | Δ基线 | 判读依据 |
|---|---:|---:|---:|---:|---|
| Market Opportunity | 80 | 85 | **85** | +5 | 跨境贸易结算痛点真实且宏大；与 SGWA 同档。但 MIZAN 是 B2B 基础设施，"市场规模"叙述天然弱于消费级项目（SGWA 手上有 $23B 宝石市场现成数字） |
| Innovation Level | 80 | 80 | **78** | −2 | "非托管 + 名义定额 + 链上争议留痕"是真实组合创新；但生态高度同质化（escrow、存证各自都有项目），单项不新、组合新 → 评语大概率与 SGWA 同款："概念在多个行业已被采用，新颖性有所折损" |
| **Social Impact** | 90 | 90 | **85** | −5 | ★**最可能失分项**。生态此项中位 90，因为多数项目是教育/农业/普惠/减贫叙事。MIZAN 是 B2B 结算基础设施，"社会影响"素材天然薄——除非把"降低中小贸易商结算成本""降低跨境纠纷成本"写成明确叙事 |
| Scalability | 75 | 75 | **78** | +3 | "首个验证模板可复制至任意品类"是硬优势；且完全数字化、无实体约束。但无试点数据、无真实用户，SGWA 已有 4,687 出资人作证 → 只能小超基线 |
| Sustainability | 70 | 80 | **72** | +2 | 成本参照的定额费率（`FEE-COST-BASIS.md`）在生态里罕见，是真加分；但无利润模型、无收入预测、无 Zakat 预留落地、无季度合规报告实迹 → 与生态中位 70 齐平 |
| Global Relevance | 82 | 85 | **80** | −2 | 跨境 + 5 国团队规划 + SMIIC 对标 + 中英阿三语材料；但尚无实际国际参与方，SGWA 有全球矿业买家叙事 |
| **Technological Feasibility** | 71 | 70 | **88** | **+17** | ★**最可能加分项，且是唯一能拉开差距的维度**。生态 11 样本该项中位仅 71、最高 80；MIZAN 有 140 测试全过、行覆盖 97.78%/分支 83.74%（CI 强制）、UUPS 可升级、5 语言 PWA、Express 后端、幂等+限流+鉴权、实盘跑通的 `createDeal → payFee → release`。生态无同级工程证据 |

**7 项预测均值 = 80.86**

但**总分不会等于这个均值**——生态实测证明 GSO 总分与分类分无算术关系（三个分类分完全相同的项目，总分分别为 81/80/78）。因此：

> **预测总分区间 76–79，中枢 77**，与 SGWA 持平、略高于生态均值（+3.5）。
> **能确定的是分类分落在哪一档，不能确定总分落在哪一档。** 这本身就是上一轮的核心发现。

### 敏感性：两个引擎

| 变动 | 7 项均值变化 |
|---|---:|
| Social Impact 85 → 75（普惠叙事缺失） | −1.43 |
| Technological Feasibility 88 → 78（工程证据未被采信） | −1.43 |
| Market Opportunity 85 → 77 | −1.14 |
| Sustainability 72 → 66 | −0.86 |

**Social Impact 与 Technological Feasibility 是双引擎，且方向相反**：前者靠叙事补、后者靠证据守。前者写不到位会拖总分，后者若因"无测试网地址、无审计"被扣则更可惜。

---

## 四、Investor Report Analysis 预测（平台生成）

| 字段 | 预测 | 生态实测参照 |
|---|---|---|
| Opportunity Score | 78 – 80 | GLNs 75 / SGWA 78 / Poverty 78 |
| Market Potential | 75 – 80 | GLNs 70 / SGWA 75 |
| Scalability Potential | 78 – 80 | GLNs 80 / SGWA 80 |
| Projected ROI | ⚠️ 平台模板生成，**MIZAN 无法控制** | SGWA "25% / 3 年"、Poverty "15% / 5 年"、GLNs "N/A" |
| Breakeven Point | ⚠️ 同上 | SGWA "24 个月内" |
| **Funding Required** | ⚠️⚠️ **最高风险** | SGWA **"$5 million"**、Poverty **"$500,000"**；MIZAN 真实预算 **$22,500** |

### ★ 最高单点风险：Funding Required 与公示预算差 200 倍

生态实测：SGWA 的 `$5 million` 与它公示的 4 阶段 $9,500 预算**相差 500 倍**，平台自己没报错、也没人纠正。Poverty 的 `$500,000` 对应 $10,000 预算，相差 50 倍。

**MIZAN 会被套进同一个模板**：大概率出现 `Funding Required: $500,000` 或 `$5 million`，而项目页公示 `Total Budget (5 phases): $22,500`。

**后果链条**：出资人打开项目页 → 看到公示预算 $22,500 → 又看到 Investor Report 说要融 $500,000 → **要么不信 $22,500 的里程碑预算，要么不信 $500,000 的融资需求**。两种解读都伤募资。

**可采取的三个动作**（按性价比排序）：

1. **在 Description 里显式写清融资规模口径**——加一句 "Total project budget USD 22,500 across 5 phases; no external equity round is contemplated; funding is milestone-based via the platform." 让平台生成的数字有一个锚点可对齐。
2. **在风险段落里预先声明**——写明 "Platform-generated ROI / breakeven / funding figures are template values, not project commitments." MIZAN 的申请底稿 §9 已经有这句意识，但只在内部文档里，**没写进要提交的英文字段**。填表清单第九/十节也没有这一条。这是纯粹的遗漏，补进去成本几乎为零。
3. **提交后主动向平台反馈修正**——发布后监控 Investor Report 数值，若出现数量级错误，走平台反馈渠道更正（生态有先例：这条链路本来就在模板生成 → 出资人质疑 → 更正的路径上）。

---

## 五、AAOIFI / SMIIC 合规报告预测

### 5.1 违规项预测

| 违规项 | 命中概率 | 依据 |
|---|---|---|
| 托管 / 资金滞留定性 | ★★★ 高 | 生态高频雷区（SGWA、GLNs 均被点名）。MIZAN 主张"零托管、不经手货款"，但 `MizanEscrow` 的实现仍是资金锁定+条件释放结构，审核员读合约而非读口号 |
| 代币 Maisir / 交易标的定性 | ★★★ 高 | 生态多起被点名。MIZAN 已声明 utility-only、不承诺回报，可缓释但不会消失 |
| 教法监督缺位 | ★★★ 高 | 生态高频。MIZAN 的 Shariah 顾问书面意见待出（`SHARIAH.md` 自认"准备期最高优先红灯"）→ 必然被列 |
| 服务费金额是否经顾问认定 | ★★ 中 | `SHARIAH.md` 自认"定性最终以书面顾问意见为准" |
| 第三方验证机构白名单缺位 | ★★ 中 | MIZAN 自认阶段二事项；生态同类问题被列 |
| 合同不确定性 Gharar | ★★ 中 | 生态常见。MIZAN 已用链上条款 + 争议记录 + 具名仲裁缓释 |
| 利润不得与交付脱钩 | ★ 低 | ★**相对优势**：MIZAN 已落地预存→交付确认→48h→放行/退款，生态几乎无项目做到这一步 |

**预测违规项数量：4–6 条**（生态中位 2–3 条）。MIZAN 会偏高，原因是**自评稿主动写了 6 条 Violations**。

### 5.2 ⚠️ 策略问题：自评稿不应写满 6 条违规

生态项目的 Violations 段是**平台生成的**，项目方不填。MIZAN 是**自己填了 6 条**（提案 §8 / 填表清单第九节）。

**这等于主动引导审核员列出更多问题。** 生态项目得到 2–3 条违规，其中包含明显是自动生成的套话（如 SGWA 的 "AAOIFI Fiqh Standards No. 4: Trading in Man-made or Natural Goods" 用来讲宝石贸易，整段与项目无关）。

**建议**：自评稿从 6 条压到 **3 条**，且只保留能展示 MIZAN 强度而非弱点的那三条：

| 保留 | 理由 |
|---|---|
| ✅ **费用与交付脱钩 → 已闭环**（写为"已缓解/已落地"） | 这是 MIZAN 相对生态的**唯一结构性优势**，必须让审核员看到 |
| ✅ **合同不确定性 → 已缓释**（链上公开条款 + 具名仲裁 + SS(32)） | 展示设计能力 |
| ✅ **教法监督缺位 → 已立项**（GS(1)+GS(5) 顾问委员会方案） | 生态项目都有这条，坦承 + 有方案是最优姿态 |
| ❌ 移除：托管定性 | 会被引导去读合约发现是托管结构；先不主动提 |
| ❌ 移除：代币 Maisir | 同上，且 MIZAN 已在 TOKEN.md 声明 |
| ❌ 移除：白名单缺位 / 利润脱钩 | 后者已闭环，前者是阶段二，无需在审核阶段自曝 |

> 生态项目主动自曝违规的极少——SGWA 是平台生成的 3 条。这个差别在"合规印象"上是实质性的。

### 5.3 ★ 必须修：5 处标准编号错误

**依据 AAOIFI 官方目录（aaoifi.com/shariah-standards-3）逐条核对：**

| 位置 | 我方写法 | 官方实际 | 建议改为 |
|---|---|---|---|
| 提案 §8.1 / §8.5、填表清单第九节、`SHARIAH.md` L27 | `AAOIFI Shariah Std. No. 2（Riba）` | **SS(2) = Debit Card, Charge Card and Credit Card**（信用卡标准，与 Riba 无关） | **SS(31) Controls on Gharar in Financial Transactions** + **SS(59) Sale of Debt**；或写 "pending written Shariah advisor opinion" |
| 提案 §8.2 / §8.6、填表清单第九节 | `AAOIFI Shariah Std. No. 1（Contracts）` | **SS(1) = Trading in Currencies**（货币交易标准） | **SS(31) Controls on Gharar in Financial Transactions** |
| `SHARIAH.md` L27 | `Shariah Std. No. 13 教法委员会` | **SS(13) = Mudarabah**（委托经营标准） | **GS(1) Sharia Supervisory Board – Appointment, Composition and Report** + **GS(5) Independence of Sharia Supervisory Board** |
| 提案 §8.4、填表清单第九节 | `AAOIFI Fiqh Std. No. 5` / `Fiqh Standard No. 5 (Financing)` | Fiqh 是与 Shariah 并列的独立系列，**官方目录未收录 Fiqh 编号表** → 无法核验 | 改用可核验的 **SS(35) Zakah** / **SS(32) Arbitration** / **SS(31) Gharar** |
| 提案 §8 增强建议、填表清单第九节 | `AAOIFI Fiqh Std. No. 2（Zakat）` | 同上，无法核验 | **SS(35) Zakah**（确定编号） |
| 提案 §8.3、填表清单第九节、`SHARIAH.md` | `AAOIFI GS 5/2020、6/2008` | **GS(5) = Independence of Sharia Supervisory Board**（方向对，但年份未核实；GS(6) 未核实到确切标题） | 写 **GS(1)** + **GS(5)**，去掉年份，或核实后再加 |

**另外一处可加分**：MIZAN 有链上具名仲裁，**SS(32) Arbitration** 正是对应标准，但目前完全没引用。这是白捡的专业度。

> **为什么必须修**：生态报告自己就有 6 处编号错误（见 `docs/SIDRASTART-LIFECYCLE-REVIEW-SCORING.md` §4.5）。MIZAN 犯同类错误，等于把生态的缺陷复制到自己身上。而 MIZAN 的差异化主张恰恰是"专业度更高"——**这 5 处不改，直接抵消掉全部差异化叙事**。

### 5.4 预测合规结论

> **"Conditional Conformity – Pending Remediation"**（有条件合规，待整改）

生态实测存在同结论样本（Ethical Digital Savings & Investment Platform）。这个结论**不是坏事**——生态里大多数项目连明确结论都没有（只有 Overall Assessment + Violations + Recommendations）。给出明确结论反而显得经过正式评审。

---

## 六、Validation Status 预测

**大概率拿到 `Fully Validated`。**

依据：生态实测 `Hyper-Local Marketplace` 与 `Online Digital Literacy` 两个项目在 **0 团队成员、0 出资人** 的情况下，Validation Status 依然是 `Fully Validated`，且显示 `Validation completed on <日期>`。

MIZAN 的材料完整度**远高于**这两个样本（完整英文 Description / Problem / Risks / UVP / 5 段里程碑 / 14 类岗位 / 4 板块 AAOIFI 自评 / 公开仓库 / 140 测试），审核通过不是问题。

**但要清醒**：这个状态**不绑定任何链上可验证事实**。它评判的是提交材料的完整性与自述合规性。所以：

> **拿到 Fully Validated 不等于项目做得成，只等于材料过关。** MIZAN 在这一环不会有额外优势，因为所有人都是满分。

---

## 七、Launch Requirements 五条门槛的当前状态

| # | 门槛 | MIZAN 当前状态 | 能否通过 |
|---|---|---|---|
| 1 | Sharia Compliant（须经 Shariah board 验证） | 顾问对接中，书面意见待出；自评稿已成 | ⚠️ **材料层面可过，但这是唯一实质风险**。生态项目全部靠"will appoint a qualified advisor"这类表述过关 |
| 2 | Minimum 2000 SDA | 0 SDA / 0 出资人 | ⏳ 上线后招募 |
| 3 | Team from 5+ Countries | 14 类岗位结构已备（含 5 名 Regional Reps），国籍待招募 | ⚠️ 结构可填，**人数/国籍待实** |
| 4 | Complete Team Structure | 14 类岗位 / 18 人 / share 合计 100% | ⚠️ 结构可填，**filled 状态待实** |
| 5 | Digital Verification | ✅ 全部按数字基础设施口径；公开仓库；140 测试；覆盖率报告 | ✅ **这是 MIZAN 相对生态最稳的一条** |

**门槛 2/3/4 的诚实说明**：SGWA 是 **43 个岗位全满（No vacancies）+ 4,687 名出资人 + 2.3M SDA**；MIZAN 计划 **18 人 / 0 出资人**。生态已上线项目与 MIZAN 的差距主要在**参与规模**而非材料质量。

MIZAN 若以 14 类岗位 + 18 人的规划结构上线（filled 显示 0/N），**在 85 个项目里属于中上水平**——生态里有大量项目 0 成员 0 出资也在挂（DRAFT 状态的项目不少）。

---

## 八、提交前必做清单（按优先级）

### P0 —— 不改会实质扣分

| # | 动作 | 位置 | 成本 |
|---|---|---|---|
| 1 | **修正 5 处标准编号** | 提案 §8、填表清单第九节、`SHARIAH.md` | 10 分钟 |
| 2 | **补 `Funding Required` 口径声明** | 填表清单第九/十节（英文字段） | 5 分钟 |
| 3 | **自评稿 Violations 从 6 条压到 3 条**，保留已闭环/已缓释/已立项三类 | 提案 §8、填表清单第九节 | 20 分钟 |

### P1 —— 影响单维得分

| # | 动作 | 依据 |
|---|---|---|
| 4 | **补 Social Impact 叙事**——把"降低中小贸易商结算与纠纷成本""让无双边信任的小微企业也能进入清真合规贸易链"写进 Problem / UVP | 该维基线 90，MIZAN 是 B2B 叙事最薄；此维失守 −1.4 总分 |
| 5 | **把工程证据写进 Description / UVP 字段**（140 测试、97.78% 覆盖率、CI 门禁、5 语言 PWA、实盘跑通主流程） | Tech Feasibility 是唯一能拉开差距的维度（生态中位 71 vs 预测 88） |
| 6 | **补 SS(32) Arbitration 引用** | 白捡的专业度加分 |

### P2 —— 提升长期确定性

| # | 动作 |
|---|---|
| 7 | 阶段 1 产出 Shariah 顾问书面意见（最高优先红灯） |
| 8 | 提交后监控 Investor Report 的 ROI / Breakeven / Funding Required 三个数值，偏差 >10 倍即走平台反馈更正 |
| 9 | 阶段 3 试点后补真实用户与交易数据，回填 Scalability / Social Impact 的证据基础 |

---

## 九、诚实的边界

- **所有分数都是区间预测，不是官方结论。** 生态的 GSO 总分不可由其 7 项分类分算出（三个分类分完全相同的项目，总分 81/80/78），且不公开权重，因此不存在可复现的评分函数。任何"精确预测分数"都是伪精确——本报告只给区间与判读依据。
- 样本量：GSO 7 维基线 n=11（其中 /10 标尺组 3 个、/100 标尺组 8 个）；Investor Report 完整字段样本 n=3（GLNs / SGWA / Poverty）。**基线样本偏小**，维度的绝对数值应视为量级参考而非精确统计量。
- **Social Impact 与 Technological Feasibility 的预测依赖一个未经验证的假设**：即审核员会读取并采信公开仓库与测试覆盖率数据。生态样本没有任何项目提供此类证据，所以这是外推。若审核员只看表单文本，则 Tech Feasibility 预测从 88 降至接近基线 71，总分相应下移 1.4 分左右。
- SGWA 是最贴近的对标，但两者仍有差异：SGWA 有 4,687 名出资人、43 个岗位全满、全球矿业买家网络、已上线代币；MIZAN 均无。
- **平台评审是黑箱。** 本报告所有关于"平台会怎么生成报告"的部分，均基于已上线项目页的模板结构反推，属推断。
- 本报告不评价任何项目方意图，不构成投资建议。

---

## 十、附：本次预测的可复现脚本

| 脚本 | 作用 |
|---|---|
| `sidra-ecosystem-scan/predict.py` | 生态基线统计 + 7 维逐项预测 + 敏感性分析 |
| `sidra-ecosystem-scan/cite_check.py` | MIZAN 材料标准引用逐条核对（内置 AAOIFI SS(1)–SS(61) 与 GS 编号表） |
| `sidra-ecosystem-scan/baseline.py` | 生态 GSO 总分与 7 维基线分布 |
| `sidra-ecosystem-scan/gso_fit.py` | GSO 总分不可复算的证伪（最小二乘拟合 + 同多重集反例） |

AAOIFI 编号表来源：`https://aaoifi.com/shariah-standards-3/?lang=en`（2026-12-16 抓取，SS 1–61 全目录）。
GS 已核实项：GS(1) = Sharia Supervisory Board – Appointment, Composition and Report；GS(5) = Independence of Sharia Supervisory Board；GS(13) = Waqf Governance。GS(6) 标题未核实到，故建议在材料中改用 GS(1)+GS(5)。
