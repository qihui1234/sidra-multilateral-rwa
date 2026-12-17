# 代币交易口径统一决议 / Token Tradability — Single Position

> 决议日期：2026-12-17。触发：`docs/SIDRASTART-TIMING-ASSESSMENT.md` 发现平台官方叙事与我方申报口径冲突。
> 本文件是代币"能不能交易 / 承不承诺价值"的**唯一口径源**；`docs/FAQ.md` 为对外口径总源，本文件为其代币条目的展开。
> 用户要求：所有英文表述须附中文对照，本文遵守。

---

## 一、一句话结论 / Conclusion

> **代币可在 SidraDex 自由转让；项目方不承诺回报/升值、不主动做市、不设流动性池、不为价格背书。**
> The token is freely transferable on SidraDex. The project promises no return or appreciation, acts as no market maker, seeds no liquidity pool, and endorses no price.

被删除的是 **"不可交易 / non-tradable / not a trading instrument"** 这一句。
保留不动的是 **"不承诺固定回报、保本或升值 / no promise of return, principal protection or appreciation"**。

这两件事此前被混在一起写，是本次要修的冲突根源。

---

## 二、冲突是什么 / The conflict

| 来源 | 原话 | 后果 |
|---|---|---|
| 平台官方 `sidrastart.com/about`（2026-12-16 抓取） | 达成里程碑后团队拿到代币，"可在 SidraDex 交易"、"长期投资、潜在价值升值" | 平台把"可交易 + 潜在升值"写成核心权益 |
| 我方提案 `SIDRA-START-APPLICATION.md`（旧稿） | 代币"效用限定、**不可交易**、不承诺回报" | 与平台叙事正面对立 |

审核员按平台口径读，会把"不可交易"理解成**放弃平台核心权益**或**一句当场能被证伪的话**——ERC-20 的 `transfer()` 属持币人函数，除非写黑名单，项目方无权禁止转让；而黑名单本身又是新的中心化把柄。

---

## 三、为什么"不承诺价值"可以不带"不可交易" / Why these are separable

关键区分——**主语不同**：

| 命题 | 主语 | 是我们能控制的吗 | 可审计吗 |
|---|---|---|---|
| "不承诺回报/升值、不做市、不设池" | **项目方**（我们不做什么） | ✅ 是 | ✅ 是——仓库里无做市合约、无 LP 种子、无回购销毁，点开即可核 |
| "持币人不可交易" | **持币人**（别人不能做什么） | ❌ 否——`transfer` 是持币人函数 | ❌ 否——除非加黑名单，而黑名单违反"开放中立"主张 |

**English:** The promise not to make a market is an auditable statement about what *we* will not do. "Non-tradable" was a claim about what *holders* may not do — we have no power to enforce it on a public DEX, and enforcing it would require a blacklist that contradicts our open-and-neutral positioning.
**中文：** "不做市"是关于**我们自己不做什么**的可审计承诺；"不可交易"是关于**持币人不能做什么**的主张——在公开 DEX 上我们无权执行，若要执行就得加黑名单，与"开放中立"定位自相矛盾。

**风险缓释没有变弱**：触发 Maisir 定性的是"项目方承诺或诱导以升值获利"，不是"持币人之间可转让"。我们保留了全部缓释项（不承诺回报、不主动做市、不设池、不背书价格），因此 `SIDRASTART-SUBMISSION-SCORE-PREDICTION.md` 中"utility-only 缓释 Maisir"的判断仍然成立；生态 85 个可交易代币也并未因此全被判 Maisir。

---

## 四、三层统一口径 / The three-layer position

| 层 | 内容 / Content | 落点 / Where it lives |
|---|---|---|
| 1. 代币性质 | **效用限定（utility-limited）**：服务费抵扣、具名交付确认/仲裁角色的履约资格、批次凭证锚定 | Description、用途设计（阶段二） |
| 2. 项目方义务 | **不承诺回报/升值、不主动做市、不设流动性池、不为价格背书**；锁定资金不生息 | AAOIFI 自评、Risks、TOKEN.md |
| 3. 持币人权利 | **可在 SidraDex 自由转让**，是否卖出由持币人自行决定 | FAQ、TOKEN.md、填表防呆段 |

**完整可贴英文 / Copy-ready English:**
```
The MIZAN token is utility-limited — service-fee credits, eligibility for named delivery-confirmation and arbitration roles, and batch-credential anchoring. The project makes no promise of return, principal protection or appreciation, acts as no market maker, seeds no liquidity pool and endorses no price. Tokens are freely transferable on SidraDex; holders decide for themselves whether to sell.
```
**中文对照：** MIZAN 代币为效用限定型——服务费抵扣、具名交付确认与仲裁角色的履约资格、批次凭证锚定。项目方不承诺回报、保本或升值，不主动做市、不设流动性池、不为价格背书。代币可在 SidraDex 自由转让，是否卖出由持币人自行决定。

---

## 五、四分法自洽 / Reconciling the four-pool split

出资人最可能追问的是"投 2000 SDA 换来什么"。答案要一次说全：

- **16.5% SDA Investment 池** = 服务费抵扣 + 履约资格（可担任具名交付确认/仲裁角色并质押）+ 可自由转让的份额。
- **不是分红权**：无利润分配（AAOIFI 自评 Enhancement 已写明"当前无利润分配"），因此不存在按份额分钱。
- **English:** The 16.5% SDA Contributor pool conveys service-fee credits, eligibility for named roles with a performance bond, and freely transferable units — not a dividend right, since the project makes no profit distribution.
- **中文：** SDA 出资人 16.5% 池对应服务费抵扣、具名角色的履约资格与可自由转让份额，**不是分红权**——项目当前无利润分配。

这一步是必须的：撤掉"不可交易"后，如果仍不说清 16.5% 是什么，审核员会默认它是可套现权益。

---

## 六、受影响文件 / Files changed

| 文件 | 改动 |
|---|---|
| `docs/SIDRA-START-APPLICATION.md` | §Recommendations 第 5 条改为三层口径并指本文 |
| `docs/MIZAN-CAPABILITY-ONE-PAGER.md` | 中英特点段的"不作交易标的"改为三层口径 |
| `docs/FAQ.md` | 新增"代币能交易吗"问答 |
| `docs/TOKEN.md` | 新增"交易与价值口径"表 + 中英对照 |
| `docs/SidraStart填表内容清单.md` / `docs/SidraStart填表内容清单-中英对照.md` | 新增"代币口径防呆"段，附可贴英文 |
| `docs/SIDRASTART-TIMING-ASSESSMENT.md` | 冲突标记为已解决，阶段 A 第 1 项划掉 |
| `docs/MIZAN-TOKEN-UTILITY-AFTER-APPROVAL.md` | 旧口径引用加注，第五节改为定论 |
| `docs/TOKEN-HOLDER-CONCENTRATION.md` / `TOKEN-DEPLOYMENT-TEMPLATE-FORENSICS.md` | 澄清"避开的是自留无锁仓，不是持币人自由转让" |
| `docs/COMPETITION-LANDSCAPE.md` | IDTC 对比句改口径 |

**未改动**：Description / Problem / Risks / UVP / AAOIFI 五组**提交字段正文**——核对确认它们只写"不承诺回报/升值"（合规义务，正确），从未写"不可交易"。本次修的是内部口径与配套文档，提交字段无需回退重写。

---

## 七、边界 / Boundaries

- 本文件是**申报口径**决定，不是链上实现。当前三个合约仍无 ERC-20、无消费入口；"可在 SidraDex 自由转让"以平台发行后实际部署为准。
- 代币效用的四项落地（服务费支付 / 履约质押罚没 / 批次凭证锚定 / 出资人 claim 账本）仍在阶段二，见 `docs/MIZAN-TOKEN-UTILITY-AFTER-APPROVAL.md`。
- 最终教法定性以平台 Shariah board 书面意见为准；本文件不构成教法裁定或投资建议。
- 平台 `/about` 为 2026-12-16 快照，提交前应再核一次官方叙事是否变化。
