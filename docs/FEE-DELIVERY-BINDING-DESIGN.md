# 服务费与交付绑定：接口改动说明（已实施）

> 状态：**已实施**（commit 见 Git 历史）。`MizanFee.sol` 已按本文落地，`forge test` 140 passed；本文保留原设计论证与代价说明。
> 触发原因：AAOIFI 对最接近项目的审计原文第三条 —— "Any profit that is **guaranteed irrespective of actual service rendered** resembles Riba or an unlawful profit-sharing model. Fees must be **cost-plus or performance-based**."

---

## 1. 问题定位（代码实测，不是推测）

| 判据 | AAOIFI 原文要求 | MIZAN 现状 | 判定 |
|---|---|---|---|
| 费用随占款金额×时间增长 | 不得 | `flatFee[Service]` 绝对额，`require(msg.value == fee)`；全合约无 bps/percent/amount× 计价 | ✅ 已规避 |
| 按成交额百分比加成 | 不得 | `MizanEscrow.sol` **零费用代码**；结算资金不进平台 | ✅ 已规避 |
| 利润不以实际交付为条件 | 必须 cost-plus 或 performance-linked | `pay(Service)` 只按服务名目收款，**不检查服务是否真的交付**；`mintBatch` 也不检查是否已付费。任何人可循环调 `pay(InspectionOnChain)` | ❌ **真缺口** |

**结论**：AAOIFI 攻击的不是"费率是不是固定"，而是"**不管服务有没有提供，钱都保底进账**"。我们前两条站得住，第三条目前站不住。

---

## 2. 设计原则

1. **非托管边界不越线**：平台永不持有**交易货款**（deal value）——这条不变。新增的只是**服务费对价**在交付确认前的条件托管，两者必须在文档里严格分开。
2. **增量修改，不重写**：保留 `pay(Service)` 的调用签名，不改 `MizanEscrow.sol` / `MizanRWA.sol`，不引入跨合约调用。
3. **UUPS 布局安全**：所有新状态**追加在 `pendingChanges` 之后**，禁止重排已有变量。
4. **退款路径不能被暂停卡死**：`refundIfUndelivered` / 仲裁执行**不加** `whenNotPaused`，否则 pause 期间付款人钱会被锁死。
5. **证据上链但 PII 不上链**：`serviceRef` / `evidenceHash` 只放哈希或业务标识，不放身份、货物、物流明文。

---

## 3. 推荐方案：预存 → 交付确认 → 条件放行

### 3.1 新增存储（追加末尾）

```solidity
// 追加在 pendingChanges 之后 —— 禁止插入到任何已有变量之前
uint256 public defaultDeliveryDeadline;              // 默认交付期限（拟 7 days）
uint256 private _receiptIdCounter;                   // 从 1 开始

enum ReceiptState { AwaitingDelivery, Delivered, Settled, Refunded, Disputed }

struct ServiceReceipt {
    address payer;
    Service service;
    uint256 amount;
    bytes32 serviceRef;        // 链下服务标识/证据哈希，无 PII
    uint256 createdAt;
    uint256 deliveryDeadline;
    uint256 deliveredAt;       // 0 = 未标记交付
    ReceiptState state;
}

mapping(uint256 => ServiceReceipt) public receipts;

bytes32 public constant DELIVERY_CONFIRMER_ROLE = keccak256("DELIVERY_CONFIRMER_ROLE");
bytes32 public constant FEE_ARBITRATOR_ROLE     = keccak256("FEE_ARBITRATOR_ROLE");
uint256 public constant DELIVERY_DISPUTE_WINDOW = 48 hours;
```

### 3.2 接口清单

| 函数 | 调用方 | 作用 |
|---|---|---|
| `pay(Service) payable returns (uint256)` | 付款人 | **签名不变**，语义改为"预存服务费、生成凭据"，钱不直接进金库 |
| `payForService(Service, bytes32 serviceRef, uint256 deadline) payable returns (uint256)` | 付款人 | 新增：带链下服务引用与自定义期限 |
| `markDelivered(uint256, bytes32 evidenceHash)` | `DELIVERY_CONFIRMER_ROLE` | 服务方标记已交付，附证据哈希 |
| `settleServiceFee(uint256)` | 任意人 | 交付确认后放行到 `treasury` |
| `refundIfUndelivered(uint256)` | 付款人，仅本人 | 超期未交付 → 原路退款，**暂停时仍可用** |
| `rejectDelivery(uint256, bytes32 reasonHash)` | 付款人，仅本人 | 48h 窗口内拒绝已标记交付的服务 → 冻结待裁 |
| `resolveDeliveryDispute(uint256, bool providerWins)` | `FEE_ARBITRATOR_ROLE` | 裁决：放行或退款，**暂停时仍可用** |
| `getReceipt(uint256)` | 任意人 | 查凭据状态 |
| `setDefaultDeliveryDeadline(uint256)` | `DEFAULT_ADMIN_ROLE` | 调整默认交付期限（下限 1 小时） |
| `nextReceiptId()` | 任意人 | 查询下一个凭据编号 |

### 3.3 关键实现骨架

```solidity
function _reserve(Service _service, bytes32 _ref, uint256 _deadline)
    internal returns (uint256 receiptId)
{
    uint256 fee = flatFee[_service];
    require(fee > 0, "unknown service");
    require(msg.value == fee, "exact flat fee required");   // 保留名义定额不变量
    require(_deadline > block.timestamp, "bad deadline");
    receiptId = ++_receiptIdCounter;
    receipts[receiptId] = ServiceReceipt({
        payer: msg.sender, service: _service, amount: fee,
        serviceRef: _ref, createdAt: block.timestamp,
        deliveryDeadline: _deadline, deliveredAt: 0,
        state: ReceiptState.AwaitingDelivery
    });
    emit ServiceFeeReserved(receiptId, msg.sender, _service, fee, _deadline);
}

function settleServiceFee(uint256 _id) external whenNotPaused nonReentrant {
    ServiceReceipt storage r = receipts[_id];
    require(r.state == ReceiptState.Delivered, "not delivered");
    require(block.timestamp >= r.deliveredAt + DELIVERY_DISPUTE_WINDOW, "dispute window active"); // 否则 rejectDelivery 形同虚设
    r.state = ReceiptState.Settled;                 // 先改状态再转账，防重入
    (bool ok, ) = payable(treasury).call{value: r.amount}("");
    require(ok, "ETH transfer failed");
    emit ServiceFeeSettled(_id, treasury, r.amount);
}

function refundIfUndelivered(uint256 _id) external nonReentrant {   // 故意不加 whenNotPaused
    ServiceReceipt storage r = receipts[_id];
    require(r.state == ReceiptState.AwaitingDelivery, "not awaiting");
    require(msg.sender == r.payer, "only payer");
    require(block.timestamp > r.deliveryDeadline, "deadline not reached");
    r.state = ReceiptState.Refunded;
    (bool ok, ) = payable(r.payer).call{value: r.amount}("");
    require(ok, "ETH transfer failed");
    emit ServiceFeeRefunded(_id, r.payer, r.amount);
}
```

状态机：`AwaitingDelivery → Delivered →(48h 争议窗口)→ Settled →(平台收入)`；`AwaitingDelivery → Refunded →(原路退回付款人)`；`Delivered → Disputed → Settled 或 Refunded`。

---

## 4. 必须摊开的代价（这是方案的核心风险）

### 4.1 口径变化 —— 最大的代价

| | 现在的表述 | 改后的表述 |
|---|---|---|
| 非托管 | "平台永不持有资金（never custodies funds，零经手）" | "平台**永不持有交易货款**；服务费在交付确认前由合约条件托管，交付后归平台，未交付原路退回" |

**风险**：外部评审可能把"服务费条件托管"读成"平台也开始做托管了"，削弱我们最硬的一条差异点。
**缓解**：任何对外材料都必须写"**服务费对价托管 ≠ 货款托管**"；金额量级差 3 个数量级（服务费 $1.45–4.34/笔，货款可达整笔合同额）；手续费从未与货款同池。

### 4.2 交付确认仍是"人证"，不是机器证明

`InspectionOnChain` / `PriorityListing` 的交付发生在链下，`markDelivered` 仍由 `DELIVERY_CONFIRMER_ROLE` 人工触发。它做到的是**把责任绑定到有 named role 的主体 + 留下证据哈希**，不是"链上自动证明服务已发生"。
**边界必须写进文档**：本方案实现的是 performance-linked 的**合约结构**，不是交付真实性的自动验证；后者依赖第三方机构白名单（阶段二）。

### 4.3 付款人可能"白嫖"

付款人可以在服务交付后拒绝确认。设计上的对冲：`rejectDelivery` 后进入仲裁，由 `FEE_ARBITRATOR_ROLE` 按证据哈希裁决，不是付款人单方说了算。

### 4.4 资金暂停风险

pause 期间 `settleServiceFee` 停摆，但 `refundIfUndelivered` 与仲裁执行**保持可用**——否则紧急暂停会把付款人的钱锁死，比不做这个改动更糟。

---

## 5. 影响面清单

**合约**：仅 `MizanFee.sol`。`MizanEscrow.sol` / `MizanRWA.sol` 零改动。

**测试**（已改造 6 处旧断言、新增 23 条，合计 140 passed）：
- `testPay_InspectionOnChain_ExactFeeRequired` → 断言从 `treasury.balance` 改为 `receipts(1).state == AwaitingDelivery`
- `testPay_AllServices_HavePositiveFlatFee` → 5 次预存生成 5 个凭据
- `testFeeDoesNotDependOnAmountOrTime` → treasury 断言改为凭据金额恒定
- `testTreasuryReceivesFees` → 加 `markDelivered` + `settleServiceFee`
- `testPay_ToGasHungryTreasury_Succeeds` → 同上
- `testPay_ToRejectingTreasury_RevertsAndKeepsFunds` → settle 失败时状态回滚，断言合约余额为 0

**新增测试（拟 10 条）**：交付前不可 settle、超期可退款、未超期不可退款、非付款人不可退款、仅确认角色可标记交付、拒绝交付进争议、仲裁放行/退款、重复 settle 防重、pause 仍可退款、凭据字段完整。

**APP**：`payFee()` 调用签名不变但需改提示文案（"已预存，待交付确认后结算"）；新增凭据查询、超时退款入口。订单记录加 `receiptId`。

**文档**：提案 UVP #1/#6、一页纸中英、README、ARCHITECTURE.md Fee 节、SHARIAH.md 收费表、WHITEPAPER 费用表述 —— 全部同步口径（这部分与任务①合并执行）。

---

## 6. 备选方案（若不采纳推荐方案）

**轻量版：仅记账，不改资金流。** `pay(Service, bytes32 serviceRef)` 增加服务引用参数，事件留痕，链下建交付台账。
- 优点：零资金流改动、零 UUPS 风险、测试改动极小。
- 缺点：AAOIFI 的核心指控（利润不以交付为条件）**没有在合约层被消除**，只是增加了审计线索。评审未必认可。

**阶段二版：链上自动放行。** 对 `BatchMint` / `SettlementChannel` 由 RWA/Escrow 合约事件自动触发放行。
- 优点：最强，无需人工确认。
- 缺点：引入跨合约依赖、破坏三个合约当前独立性、UUPS 升级面扩大。**不建议现在做。**

---

## 7. 已采用的三个决策（实施记录）

1. **口径边界**：采用"平台永不持有货款；服务费在交付前条件托管"。对外材料必须同时写"**服务费对价托管 ≠ 货款托管**"；两者金额差三个数量级、不同池。
2. **确认角色**：`DELIVERY_CONFIRMER_ROLE` 与 `FEE_ARBITRATOR_ROLE` 初期均授予部署方（平台运营方）；阶段二移交第三方机构白名单。
3. **交付期限**：默认 7 天；`setDefaultDeliveryDeadline` 可调整（下限 1 小时），付款人可用 `payForService` 传自定义期限。服务费针对单项数字服务，与 3 个月履约期不是同一时间尺度。

---

## 8. 证据边界

- ✅ **铁证**：AAOIFI 审计原文来自 SidraStart 官方项目详情接口；代码行为来自本地逐行读取 `MizanFee.sol` / `MizanEscrow.sol` / `MizanRWA.sol` 与 `test/fee/MizanFee.t.sol`。
- ⚠️ **推断**：把 AAOIFI 对"escrow fixed markup"的判词套用到我们的"按服务定额"上，是**解释性推演**，不是 AAOIFI 对我们的正式裁定。最终定性仍以平台 Shariah board 书面意见为准。
- ✅ **已实施**：`MizanFee.sol`、6 处测试断言改造 + 23 条新增测试、APP 五语界面与用户须知、提案/一页纸/SHARIAH/架构等文档口径，均已落地。`forge test` 140 passed / 0 failed。
