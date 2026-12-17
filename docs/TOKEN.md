# 代币说明 / Token — Mizan (MIZAN)

> 状态：名称已定，符号已定；**发行申请、SidraDex 上架、商标核查待办**。

## 命名寓意 / Meaning

**Mizan（ميزان，天平）**，中文"天平通证"。取意《古兰经》55:7：

> "他将诸天升高，并设置了天平（الميزان）；你们不要逾越法度。你们当秉公称量，不要克扣天平。"

另有 42:17、57:25、21:47 佐证；经注学家伊本·阿巴斯将"天平"解为公平（عدل）。

与项目逐条对应：

| 天平寓意 | 项目对应 |
|---|---|
| 秉公称量、不缺斤少两 | 结算托管不偏袒任何一方，参与方平等对接 |
| 不要逾越法度 | 收费不随占款金额×时间增长（避 Riba）、不碰钱、固定费明码标价 |
| 分毫不差可验证 | 验证结果哈希上链、批次存证凭证 |
| 人人不受亏枉 | 保证金先行赔付、消费者保障 |

**别的名字讲"我是谁"，Mizan 讲"我怎么对你——公平"。**

## 查重结论 / Availability

- SidraDex 支持代币列表与 SidraChain 链上抽查：**未见 MIZAN/MZN**（落脚生态链干净）
- CoinGecko / CoinMarketCap：无 MIZAN 符号
- 外部有 Mizan Protocol（MZN，BEP-20）、Mizan Treasury、MizanPay——**不同链、不同符号，不冲突**
- 符号选 **MIZAN 不选 MZN**；提交前需在 SidraDex 实际输入核验一次 + 查商标
- 备选：**SidraMizan（SMIZ）**，寓意不变

## 官方固定四分法 / Fixed Distribution

| 池 | 占比 | 获得方式 |
|---|---|---|
| Sidra Holding | 16.5% | 官方留存 |
| SDA Investment | 16.5% | 按 SDA 出资占比分配（全体出资人） |
| Cash Investment | 33% | 现金投资池 |
| Team Shares | 34% | 按认领角色获得、按里程碑释放 |

- 个人 SDA 出资人预估份额 =（个人 SDA ÷ 项目 SDA 总额）× 16.5%
- 团队 34% 内部：项目方填每角色 `share`（合计 100），页面展示 = `share × 34%`
- 四分法官方固定，项目方不可更改
- **不承诺固定回报、保本或升值**

## 交易与价值口径 / Tradability and value position

> 统一口径，与 `docs/FAQ.md` 一致。改这一条前先读 `docs/TOKEN-TRADABILITY-POSITION.md`。

| 层面 | 口径 | 为什么这样写 |
|---|---|---|
| 代币性质 | **效用限定型（utility-limited）**——服务费抵扣、履约资格（交付确认人/仲裁员质押）、批次凭证锚定 | 有真实消费场景，不靠"承诺升值"支撑需求 |
| 项目方义务 | **不承诺回报、保本或升值；不主动做市、不设流动性池、不为价格背书** | 规避 Riba / Maisir / Gharar 定性；这是"项目方不做什么"，可在公开仓库逐项核验（无做市合约、无 LP 种子、无回购） |
| 持币人权利 | **可在 SidraDex 自由转让**，项目方不限制、不禁止 | 平台 `/about` 官方叙事即为"可交易 + 潜在升值"；ERC-20 `transfer` 属持币人函数，项目方无权禁止，写"不可交易"是兑现不了的承诺 |

**中英对照 / Bilingual:**

> 代币可在 SidraDex 自由转让；项目方不承诺回报或升值，不主动做市、不设流动性池、不为价格背书。
> The token is freely transferable on SidraDex. The project makes no promise of return or appreciation, acts as no market maker, seeds no liquidity pool, and endorses no price.

> ⚠️ 红线：不要把"不承诺价值"写成"不可交易"。前者是我们的可审计义务，后者是对持币人的无权限制，且与平台叙事直接冲突。四分法中出资人的 16.5% 定义为服务费抵扣与履约资格，而非分红权。

> **链上实现状态（2026-12-16 实测）**：四分法目前是**申报口径**，链上尚无强制载体——本仓库现有合约仅 `MizanEscrow` / `MizanFee` / `MizanRWA` 三件，**无 ERC-20、无 vesting、无总量上限（cap）、无分配合约**。生态侧 85 个已上线代币的链上实测显示：单一 EOA 持 61.95%、跨项目复用两个固定归集地址、无上限 `mint`、无里程碑释放；MIZAN 若不设 cap 与 vesting，「官方固定不可更改」在链上不成立。差距分析见 `docs/TOKEN-ALLOCATION-GAP-ANALYSIS.md`。
