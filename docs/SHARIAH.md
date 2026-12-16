# 教法合规 / Shariah Compliance

> 状态：机制方案已出，**Shariah 顾问/监督委员会对接中（准备期最高优先红灯）**，书面意见待出。

## 收费教法判定 / Fee Rulings

| 收费项 | 教法属性 | 判定 |
|---|---|---|
| 注册/实名/上架/基础凭证 | 免费（Tabarru' 性质） | 合规 |
| 检测上链/批次凭证铸造 | Ujrah 服务费（按服务名目的名义定额） | 与货值/时长/结果无关；待确认：收费与交付的链上绑定 |
| 优先展示/内容服务 | Ijārah 服务租赁（名义定额） | 同上 |
| 结算通道技术服务费 | Ujrah（名义定额，不随金额/时间/结果） | 申请阶段不预设币种，成为平台项目后按官方口径对接；待确认：同上 |
| 节点年费 | Ijārah（固定年费，非买股份） | 未承诺回报 |

**Riba 红线（两条）**：①费用随"占款金额 × 占用时间"增长 → 利息；②费用按成交额比例加成（fixed markup on transaction value）→ 类保证回报。
本项目的名义定额对两条都规避：`flatFee[Service]` 是绝对额，`require(msg.value == fee)` 精确支付，全合约无比例型计价，结算合约零费用。费率参照已记录的服务与运营成本（见 `FEE-COST-BASIS.md`）。

**⚠️ 尚未闭环的一条**：AAOIFI 审计原文另要求"利润不得以与实际服务交付无关的方式保底取得"（cost-plus 或 performance-linked）。当前 `pay()` 按服务名目收款，链上未与交付事件绑定，任何人可重复调用。已按 `FEE-DELIVERY-BINDING-DESIGN.md` 落地（预存 → 交付确认 → 48h 争议窗口 → 条件放行 + 超时退款），收费不再与交付脱钩；但交付确认仍是 named role 的人证，不是机器证明。**教法定性最终以书面顾问意见为准。**

## 教法监督 / Shariah Governance

- 设教法监督委员会（AAOIFI GS(1) Sharia Supervisory Board – Appointment, Composition and Report 要求；GS(5) Independence of Sharia Supervisory Board 要求独立性——监督方不兼任管理决策、不承担运营职责）
- 职责：日常运营与认证流程监督、费用结构审查、代币交易教法认定
- 状态：组织/流程/委托要点/材料包方案已出，待聘顾问落实

## 对齐标准
AAOIFI（SS(31) Controls on Gharar in Financial Transactions：合同不确定性、费用按金额/时长加成的定性；SS(32) Arbitration：链上具名仲裁；SS(35) Zakah：提现与分配环节的清真责任；GS(1) Sharia Supervisory Board – Appointment, Composition and Report + GS(5) Independence of Sharia Supervisory Board：教法监督委员会设立与独立性；交付绑定已落地，定性待顾问书面意见）
GSO 5.4/6.2/7.3（支付路由、AI 验证透明、数据本地化）
SMIIC-001/003/009/012/017/004/021（隐含利息、数据、AI 审计、认证审核员、区域法规）

> **引用规范**：AAOIFI 引用一律写 `SS(n)` 或 `GS(n)` 编号 + 官方标题原文，**不写未经核实的年份**。编号对照来源 `https://aaoifi.com/shariah-standards-3/?lang=en`（SS 1–61 全目录）。本文件此前曾将 Riba 误标为 `Shariah Std. No. 2`（实为信用卡标准 SS(2)）、教法委员会误标为 `No. 13`（实为 Mudarabah SS(13)）、Zakat 误标为 `Fiqh Std. No. 2`（正主为 SS(35)），均已更正。

## 后续对接事项（申请阶段不提出）
> 以下为成为 SidraStart 平台项目后再对接的事项，申请阶段不作为问题向官方提出：
1. 结算通道币种口径（Q11）
2. 代币交易/升值的教法认定（Q15）
3. 结算托管结构的教法合规确认（Q4）
