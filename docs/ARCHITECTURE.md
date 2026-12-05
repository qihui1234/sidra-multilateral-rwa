# 技术架构 / Architecture

> 里程碑 2 完成：核心合约已实现单元测试、测试网部署就绪。

## 组件 / Components

| 层 | 组件 | 职责 |
|---|---|---|
| 前端 | Web App (`app/`) | 商家注册/上架/撮合/查询；KYC 跳转 KYCPort；多语言 |
| 后端 | API (`backend/`) | 订单、匹配、争议仲裁、链下加密库、链上事件索引 |
| 合约 | Sidra Chain (`contracts/`) | **MizanRWA** (RWA 证书)、**MizanEscrow** (托管+仲裁)、**MizanFee** (服务费治理) |
| 数据 | 链上 + 链下 | 链上仅哈希/凭证/交易；PII 不上链，按法域加密驻留 |

## 核心合约 / Core Contracts

### MizanRWA — RWA 批次证书 (ERC721 + UUPS + Pausable)
- `mintBatch(bytes32 inspectionHash)` — 铸造，锚定第三方检测报告哈希
- `transferBatch(uint256 batchId, address to)` / `transferBatch(address from, address to, uint256[] batchIds)` — 单笔/批量转移
- `burnBatch(uint256 batchId)` / `burnBatch(uint256[] batchIds)` — 单笔/批量销毁（赎回/注销）
- `pause()` / `unpause()` — 紧急熔断
- UUPS 可升级，`_authorizeUpgrade` 仅 DEFAULT_ADMIN_ROLE

### MizanEscrow — 多边托管 + 争议仲裁 + 超时退款 (UUPS + Pausable + ReentrancyGuard + AccessControl)
- `createDeal(address seller)` — 买家创建交易，资金锁定；默认 30 天超时
- `release(uint256 dealId)` — 买家确认收货，资金直达卖家（**平台不托管**）
- `dispute(uint256 dealId)` — 任意一方发起争议
- `arbitrate(uint256 dealId, bool buyerWins)` — ARBITRATOR_ROLE 裁决：买家胜→退款；卖家胜→放款
- `timeoutRefund(uint256 dealId)` — 超时后买家可单方面退款
- `setArbitrator(address, bool)` — 管理员增减仲裁员
- `pause()` / `unpause()` — 紧急熔断
- UUPS 可升级

### MizanFee — 固定服务费 + 时间锁治理 (UUPS + Pausable + AccessControl)
- `pay(Service)` — 精确支付固定费用（Ujrah 模式，**无 Riba**：费用不随金额×时间变化）
- `scheduleFeeChange(Service, uint256 newFee)` — FEE_MANAGER_ROLE 提议，48h 时间锁
- `executeFeeChange(Service)` — 时间锁过期后任意人可执行
- `cancelFeeChange(Service)` — 撤销待执行变更
- `updateTreasury(address)` — 更新金库
- `pause()` / `unpause()` — 紧急熔断
- UUPS 可升级

## 资金流 / Value Flow

```
Buyer ──(SDA / 项目代币 / 法币，待官方书面确认)──> MizanEscrow (智能合约托管)
                                                      │
                                           条件满足自动放款 / 仲裁 / 超时退款
                                                      ▼
                                                   Seller
```

**平台不持有、不经手货款。** 平台收入仅为明码标价的技术/增值服务费 (MizanFee)。

## 安全边界 / Security Boundaries

- ✅ 收费固定、不随占款金额×时间增长 → **Riba 合规**
- ✅ PII 不上链，链下加密按法域驻留 → **数据合规**
- ✅ 重入防护、角色访问控制、紧急暂停、UUPS 升级授权 → **合约安全**
- ✅ 仲裁超时机制、资金不被永久锁定 → **活性保证**
- ⚠️ 合约需第三方审计后方可生产使用
- ⚠️ 结算货币 (SDA/项目代币/法币) 待 Sidra 官方书面确认
- ⚠️ Shariah 顾问书面意见待补齐 (里程碑 2 红线项)

## 部署拓扑 / Deployment Topology

```
┌─────────────────────────────────────────────────────────────┐
│                      Sidra Chain                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  MizanRWA    │  │ MizanEscrow  │  │    MizanFee      │  │
│  │  (ERC721)    │  │  (托管+仲裁) │  │  (费用+时间锁)    │  │
│  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘  │
│         │                 │                   │             │
│         ▼                 ▼                   ▼             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              共享基础设施                            │  │
│  │  UUPS Proxy · AccessControl · Pausable · Events      │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## 事件索引 / Off-Chain Indexing

所有关键状态变更均发射事件，供后端索引器监听：
- `BatchMinted`, `BatchTransferred`, `BatchBurned` (RWA)
- `DealCreated`, `DealReleased`, `DealDisputed`, `DealArbitrated`, `DealRefunded` (Escrow)
- `FeePaid`, `FeeScheduled`, `FeeExecuted`, `FeeCancelled` (Fee)

## 升级路径 / Upgrade Path

1. 新实现合约部署
2. 管理员调用 `upgradeTo(newImpl)` (通过 UUPS)
3. `_authorizeUpgrade` 仅 DEFAULT_ADMIN_ROLE 可调用
4. 存储布局兼容性由开发者保证（推荐使用 OpenZeppelin Upgrades Plugins 验证）
