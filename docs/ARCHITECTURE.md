# 技术架构 / Architecture

> 里程碑 2 完成：核心合约已实现单元测试、测试网部署就绪。

## 组件 / Components

| 层 | 组件 | 职责 |
|---|---|---|
| 前端 | Web App (`app/`) | 结算托管创建、链上服务付费、结算款释放、存证/仲裁查询与操作；多语言（KYC 身份层为阶段二规划，当前未接入） |
| 后端 | API (`backend/`) | 结算记录索引、争议裁决记录、链下加密库、链上事件索引 |
| 合约 | Sidra Chain (`contracts/`) | **MizanRWA** (存证凭证)、**MizanEscrow** (结算托管+仲裁)、**MizanFee** (数字服务治理) |
| 数据 | 链上 + 链下 | 链上仅哈希/凭证/交易；PII 不上链，按法域加密驻留 |

> 平台定位：纯数字化链上结算与信任验证基础设施。不售货、不持库存、不安排物流、不开展线下业务；全部交付物为公开代码库可验的数字资产。

## 核心合约 / Core Contracts

### MizanRWA — 存证凭证 (ERC721 + UUPS + Pausable)
- `mintBatch(bytes32 inspectionHash)` — 铸造，锚定第三方验证结果的哈希存证（链上字段名为 `inspectionHash`，指链下检验报告的哈希）
- `transferBatch(uint256 batchId, address to)` / `transferBatch(address from, address to, uint256[] batchIds)` — 单笔/批量转移
- `burnBatch(uint256 batchId)` / `burnBatch(uint256[] batchIds)` — 单笔/批量销毁（赎回/注销）
- `pause()` / `unpause()` — 紧急熔断
- UUPS 可升级，`_authorizeUpgrade` 仅 DEFAULT_ADMIN_ROLE

### MizanEscrow — 结算托管 + 争议裁决 + 超时退款 (UUPS + Pausable + ReentrancyGuard + AccessControl)
- `createDeal(address counterparty)` — 参与方 A 创建结算托管，资金锁定；默认 30 天超时（向后兼容，术语层无结构化参数）
- `createDealWithTerms(address seller, uint256 timeout, bytes32 contractHash, bytes32 verificationHash, uint256 totalAmount, uint256 installmentIndex, uint256 installmentCount)` — 结构化建单入口：支持逐单超时（预付/尾款拆单、对齐 3 个月合同期限）与声明式元数据；`timeout=0` 用默认值。第三个核验哈希字段为第三方 KYC/KYB 结论哈希（链上只放哈希、无明文身份），当前仅占位待接入
- `getDealTerms(uint256 dealId)` — 读取结构化元数据（`DealTerms`）
- `release(uint256 dealId)` — 参与方确认后，资金直达参与方 B（**平台不托管**）
- `dispute(uint256 dealId)` — 任意一方发起争议
- `arbitrate(uint256 dealId, bool buyerWins)` — ARBITRATOR_ROLE 裁决：买家胜→退款；卖家胜→放款
- `timeoutRefund(uint256 dealId)` — 超时后买家可单方面退款
- `setArbitrator(address, bool)` — 管理员增减仲裁员
- `pause()` / `unpause()` — 紧急熔断
- UUPS 可升级

### MizanFee — 按服务名目的名义定额 + 时间锁治理 (UUPS + Pausable + AccessControl)
- `pay(Service)` — 精确支付名义定额（`flatFee[Service]` + `require(msg.value == fee)`；**无 Riba**：与交易金额、占款金额、锁定时长、成交结果均无关，非按货值加成）
- `payForService(Service, serviceRef, deliveryDeadline)` — 同一预存入口的扩展版，支持链下服务引用与自定义交付期限；合约与单元测试均已就绪。当前演示前端（`app/`）仍调用签名不变的旧版 `pay()`，此扩展入口为下一阶段 API 服务层（`services/api/`）预留，尚未在前端或后端接线。
- 费率参照服务与运营成本基准，见 `FEE-COST-BASIS.md`；收费与交付已链上绑定（预存 → 交付确认 → 48h 窗口 → 条件放行；超期原路退款），见 `FEE-DELIVERY-BINDING-DESIGN.md`；服务费对价托管 ≠ 货款托管
- `scheduleFeeChange(Service, uint256 newFee)` — FEE_MANAGER_ROLE 提议，48h 时间锁
- `executeFeeChange(Service)` — 时间锁过期后任意人可执行
- `cancelFeeChange(Service)` — 撤销待执行变更
- `updateTreasury(address)` — 更新金库
- `pause()` / `unpause()` — 紧急熔断
- UUPS 可升级

## 资金流 / Value Flow

```
参与方 A ──(结算币种申请阶段不预设)──> MizanEscrow (智能合约托管)
                                          │
                               条件满足自动释放 / 裁决 / 超时退款
                                          ▼
                                      参与方 B
```

**平台不持有、不经手货款。** 平台收入仅为明码标价的数字服务费 (MizanFee)。结算币种不写死，成为平台项目后按官方口径对接。

## 安全边界 / Security Boundaries

- ✅ 收费固定、不随占款金额×时间增长 → **Riba 合规**
- ✅ PII 不上链，链下加密按法域驻留 → **数据合规**
- ✅ 重入防护、角色访问控制、紧急暂停、UUPS 升级授权 → **合约安全**
- ✅ 仲裁超时机制、资金不被永久锁定 → **活性保证**
- ⚠️ 合约需第三方审计后方可生产使用
- ⚠️ 结算货币申请阶段不预设，成为平台项目后按官方口径对接
- ⚠️ Shariah 顾问书面意见待补齐 (里程碑 2 红线项)

## 存证验证闭环 / Attestation Verification Loop

> 哈希存证常被误解为"链上有个数，买家看一眼就信"。这里写清**完整闭环的两步**，以及当前代码**未实现**的部分，避免对外表述越过实际能力。

**两步才闭环（Two steps required）**

1. **重算比对（完整性）** — 验证方对持有的检验报告文件**原始字节**重算 SHA-256（前端 `hashFile()` 用 `crypto.subtle.digest("SHA-256", ...)` 对文件 `ArrayBuffer` 计算），与链上 `Batch.inspectionHash` 比对。一致即证明**这份文件未被改过或掉包**。
2. **查登记（登记真实性）** — 验证方独立查询链上该哈希**是否真被登记过**、登记人（`producer`）、登记时间（`createdAt`）是否对得上。一致即证明**这个哈希是一条真实的登记记录，而非自称**。

两步缺一不可：只有第 1 步，无法排除"哈希是编造的"；只有第 2 步，无法排除"文件已被替换"。

**哈希认字节，不认内容 / Hash covers bytes, not meaning**

哈希作用于**文件原始字节**，不是语义内容。因此：

- ✅ 文件层面的复制（U 盘拷贝、邮件转发、下载同一份 PDF）→ 字节一致 → 哈希一致 → 可验。
- ❌ 内容层面的复制（截图转文字、重新扫描成新 PDF、重新排版打印、格式转换）→ 字节改变 → 哈希完全不同 → **验不过**。

准确表述是"验证方需持有**字节完全一致的同一份文件**"，而非"复印件"或"知道报告内容"。验证方**无法**仅凭报告内容描述重算出哈希——哈希不存在于语义层。

**当前未实现 / Not yet implemented**

- 上述两步**目前无强制环节**：APP 提供重算入口，但放款确认（`release`）不强制验证方先提交"已验哈希"凭证，全流程依赖参与方自觉。整套机制的价值完全压在"验证方确实重算并比对"这一步上，属**已知缺口**。
- 链上登记只证明"某哈希被登记"，**不证明出具报告的机构权威**——机构权威性由第三方白名单与准入标准（阶段二）承担，两者不可互相替代。
- 报告**原件真伪**亦不在哈希能力范围内：哈希只保证交付给你的那份与登记时一致，无法判断报告内容本身是否真实。

## 已知缺口与阶段二路线图 / Known Gaps & Phase-2 Roadmap

> 以下为准备期已识别、但当前代码未完全覆盖的真实贸易缺口。已就其中一部分做出**结构预留**（`createDealWithTerms` / `DealTerms`），但"预留字段 ≠ 已实现业务流程"，对外不得表述为已交付。

**1. 链下合同与链上结算的桥接**
- 自然语言合同（交货期、运输、违约办法）无法被智能合约读取。当前 `DealTerms` 只提供 `contractHash`（链下合同正文哈希锚定）+ 声明式金额/期数元数据，供链下索引与仲裁参考。
- 合约不核验合同真伪、不强制关联存证凭证；合同结构化上链、与 `MizanRWA` 存证凭证的强制挂钩属阶段二。
- 根本边界不变：合约只认事先结构化的数字参数，不认合同文本。

**2. 分期 / 预付款 + 尾款**
- `createDealWithTerms` 已支持逐单超时与 `installmentIndex/installmentCount` 元数据，可把一张合同拆成多张独立单据（预付一张、尾款一张，各锁各的钱、各设各的到期日）。
- 当前为**声明式**：合约不校验期数连续性、不跨单汇总、不自动释放尾款。跨单合同总额核对与按节点释放属阶段二。

**3. 实体类型（企业/个人）与 AML**
- 平台当前不区分钱包归属个人还是公司，也不采集任何身份明文。公对公（KYB）合规要求与隐私最小化并不必然冲突：方向是**第三方核验方持有明文，平台只接收"已核验通过"结论 + 凭证哈希**。
- `DealTerms.verificationHash` 为该结论哈希的预留位，当前为空占位，待第三方核验服务接入后填充。
- AML 能力当前无运行时拦截：制裁名单筛查、链上行为分析、风险分级、可疑交易报告 + 合规官审查均为阶段二；合约 `pause()` 仅可作应急冻结（只冻后续放款，追不回已放款）。详见提案 §4 风险表、§10 待专业确认清单与 PRIVACY.md。

**4. 税务**
- 跨境货款（关税/进口 VAT/所得税）归参与方各自法域；平台服务费按其注册地法律纳税。是否构成平台代扣代缴义务取决于注册地与交易结构，**须专业法律意见确认**，本材料不替律师定性。提案 §7.2 已设 Legal Advisor 规划岗。

**5. 验证方验真无强制环节**
- 存证验证闭环需"重算比对 + 查登记"两步（见「存证验证闭环」节），但当前 `release` 放款确认**不要求**验证方先提交"已验哈希"凭证，APP 虽提供重算入口，依赖参与方自觉。
- 若验证方跳过重算、仅凭卖家转述即放款，存证机制形同虚设——**这是信任链条上目前最弱的一环**。
- 阶段二方向（待定，需老王确认口径后再设计）：是否在放款前置"已验哈希"声明 + 哈希回执留痕、是否在争议仲裁中把"是否验真"作为举证责任分配项。**当前代码未实现，不得表述为已交付。**

**6. 第三方验证机构准入标准**
- 链上 `mintBatch` 仅约束"调用方须持有 `MINTER_ROLE`"，但**该角色当前由部署方持有**，尚无一家外部检验机构获授权；谁有资格出报告、凭证如何发放、白名单如何审核，均未落地。
- 因此链上登记只能证明"某哈希被登记"，**不能证明"出具报告的机构权威"**——该结论的成立依赖本项（白名单 + 准入标准 + 人工审核 + 追责），属阶段二。详见提案 §8 风险应对与 §4 风险表。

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
- `DealCreated`, `DealTermsSet`, `DealReleased`, `DealDisputed`, `DealArbitrated`, `DealRefunded` (Escrow)
- `FeePaid`, `FeeScheduled`, `FeeExecuted`, `FeeCancelled` (Fee)

## 升级路径 / Upgrade Path

1. 新实现合约部署
2. 管理员调用 `upgradeTo(newImpl)` (通过 UUPS)
3. `_authorizeUpgrade` 仅 DEFAULT_ADMIN_ROLE 可调用
4. 存储布局兼容性由开发者保证（推荐使用 OpenZeppelin Upgrades Plugins 验证）
