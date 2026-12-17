# MIZAN 能力一页纸 / Capability One-Pager

> 用途：对外沟通用的项目能力速览（SGWA / SidraStart / 潜在合作方）。
> 口径：中英对照，英文为对外主口径；所有"已落地"表述均以公开仓库代码为准。
> 状态：**准备期（Prep）**——合约未审计、无测试网地址、未部署生产；不得表述为已上线系统。

---

## 0. 一句话定位 / One-line positioning

**中文**：建在 Sidra Chain 上的纯数字化链上结算与信任验证基础设施。平台不售货、不持库存、不安排物流、不开展线下业务，只提供可公开验证的数字结算与信任层。

**EN**: A fully digital on-chain settlement and trust-verification infrastructure on Sidra Chain. The platform does not sell goods, hold inventory, arrange logistics, or conduct offline business — it provides only a publicly verifiable digital settlement and trust layer.

---

## 1. 功能（已落地，代码可验）/ Capabilities (implemented, code-verifiable)

**中文**

| 模块 | 功能 |
|---|---|
| 结算托管 `MizanEscrow` | 建单锁资、放款、发起争议、具名仲裁、超时退款、紧急暂停 |
| 信任存证 `MizanRWA` | 第三方验证哈希上链、批次凭证铸造/转移/销毁、暂停熔断 |
| 名义定额服务付费 `MizanFee` | 按服务名目明码定额，与货值/时长/结果无关；费率参照成本基准、变更 48 小时时间锁、金库管理 |
| APP（`app/`，当前演示入口） | 共 10 个页面路由：侧栏导航 8 项（总览 / 结算托管 / 信任存证 / 争议仲裁 / 代币 / 网络 / 设置 / 我的页面）+ 页脚信息页 2 项（隐私保护条款 / 用户须知）；其中 5 项当前可用（总览 / 结算托管 / 信任存证 / 争议仲裁 / 我的页面·私密），代币 / 网络 / 设置 3 项标注"规划中"；EIP-6963 钱包发现、无钱包只读、文件 SHA-256、订单状态机与钱包过滤、超时倒计时、五语含阿语 RTL |
| 后端（`backend/`） | 同源 Express API + 订单簿；地址/金额/交易哈希校验、幂等、分页、写令牌鉴权、限流 |
| 工程验证 | 主线 `createDeal → payFee → release` 本地跑通；140 单元测试全过，行覆盖 97.78% / 分支 83.74%；Foundry + Hardhat + CI + Solhint |

主线资金流：参与方 A →（结算币种申请阶段不预设）→ MizanEscrow 合约 → 条件释放 / 裁决 / 超时退款 → 参与方 B。**平台不持有、不经手货款。**

**EN**

| Module | Capability |
|---|---|
| Settlement `MizanEscrow` | Create/lock deal, release, raise dispute, named arbitration, timeout refund, emergency pause |
| Attestation `MizanRWA` | Anchor third-party verification hashes, batch credential mint/transfer/burn, circuit breaker |
| Nominal per-service fee `MizanFee` | Published flat amount per named service, independent of value / duration / outcome; cost-referenced tariff, 48h timelock on changes, treasury management |
| Web App (`app/`, live demo entry) | 10 page routes in total: 8 sidebar nav items (overview / settlement / attestation / dispute / token / network / settings / mine) + 2 footer information pages (privacy policy / terms of use); 5 are currently usable (overview / settlement / attestation / dispute / mine-local-private) and token / network / settings are labeled "planned"; EIP-6963 wallet discovery, read-only mode, file SHA-256, order state machine & wallet filter, timeout countdown, five languages incl. Arabic RTL |
| Backend (`backend/`) | Same-origin Express API + order book; address/amount/tx-hash validation, idempotency, pagination, bearer write-token, rate limit |
| Engineering | Main flow `createDeal → payFee → release` runs locally; 140 unit tests passing, 97.78% line / 83.74% branch coverage; Foundry + Hardhat + CI + Solhint |

Value flow: Counterparty A → (settlement currency not preset at application stage) → MizanEscrow contract → conditional release / arbitration / timeout refund → Counterparty B. **The platform never holds or custodies funds.**

---

## 2. 特点（设计取舍与合规内建）/ Differentiators (design & compliance by default)

**中文**

- **非托管**：交易货款在参与方与合约间直接流转，平台零经手、零保管；服务费对价在交付确认前由合约条件托管（≠ 货款托管），交付后放行、未交付原路退回。
- **名义定额 Riba-free**：按服务名目明码标价，**与交易金额、占款金额、锁定时长、成交结果均无关**，非按货值加成；费率参照服务成本基准（见 `FEE-COST-BASIS.md`）；代币效用限定，项目方不承诺回报/升值、不主动做市、不为价格背书，持币人可在 SidraDex 自由转让。
- **PII 不上链**：①验证报告与凭证——原件链下加密，仅哈希上链；校验闭环为两步：验证方对报告**原始字节**重算 SHA-256 与链上哈希比对（证明文件未被改过/掉包），再独立查链上该哈希的登记记录、登记人与时间（证明该哈希确为真实登记而非自称）。哈希作用于字节而非语义，内容层面的复制（重排、扫描、格式转换）无法通过校验。②身份数据（KYC）——全程链下加密存储，不上链、也不存哈希，仅供核验。两类数据严格分离：上链的哈希只对应存证报告，不含身份信息。**边界**：链上登记只证明"某哈希被登记"，不证明出具报告的机构权威（依赖第三方白名单与准入标准，属阶段二）；且当前放款环节**未强制**验证方先验真，依赖参与方自觉。
- **争议链上裁决留痕**：具名仲裁 + 超时退款，避免任意裁量，资金不被永久锁定。
- **安全与治理**：UUPS 可升级（仅管理员授权）、重入防护、角色权限、紧急暂停、费用变更时间锁。
- **开源可验**：全部交付物在公开仓库与区块浏览器可查；五语 PWA 界面。

**EN**

- **Non-custodial**: value moves directly between counterparties and the contract; the platform never holds or custodies funds.
- **Riba-free nominal per-service fees**: published flat amounts independent of transaction value, occupied amount, holding duration and settlement outcome — not a percentage markup; tariffs referenced to documented service costs (see `FEE-COST-BASIS.md`); utility-limited token: the project promises no return or appreciation, acts as no market maker and endorses no price; holders may trade freely on SidraDex.
- **PII stays off-chain**: (1) Verification reports & credentials — originals encrypted off-chain, only their hashes anchored on-chain. Verification is a **two-step loop**: the verifier recomputes SHA-256 over the report's **raw bytes** and compares it with the on-chain hash (proving the file was not altered or swapped), then independently checks the on-chain registration record — hash, producer, timestamp — (proving the hash is a genuine registration, not a self-asserted one). Hashes cover bytes, not meaning: content-level copies (re-layout, re-scan, format conversion) cannot pass verification. (2) Identity data (KYC) — stored encrypted off-chain end-to-end, never written on-chain and never hashed on-chain, used solely for identity verification. The two data classes are strictly separated: on-chain hashes correspond only to attestation reports, never to identity data. **Boundaries**: an on-chain registration proves only that *a hash was registered*, not that the issuing institution is authoritative (depends on the third-party whitelist and admission standard — phase two); and the release step currently **does not require** the verifier to have checked, relying on participant discipline.
- **On-chain dispute trail**: named arbitration + timeout refund — no arbitrary discretion, funds never permanently locked.
- **Security & governance**: UUPS upgrade (admin-authorized), reentrancy guard, role-based access, emergency pause, timelocked fee changes.
- **Open & verifiable**: all deliverables in a public repository and on the chain explorer; five-language PWA interface.

---

## 3. 竞争优势（分层说）/ Competitive advantage (tiered)

**中文**

- **不唯一**：单独做 escrow、验证存证或固定费的项目在生态里都有（SIDRA SECURE、SGWA、VERITASK 等）。
- **组合唯一**：把 **非托管结算 + 链上存证 + 固定费 + 争议链上裁决 + PII 不上链 + 开源可验** 打包成中立基础设施，对照生态 85 个注册项目逐一核对，目前唯一。
- **对照锚点**：最接近的 SIDRA SECURE 是"托管 + 交易费"模式，被 AAOIFI 点名托管定性与浮动费两个雷；MIZAN 的"非托管 + 固定费"是同一问题的相反解法。
- **诚实边界**：该"唯一"是基于公开页当前快照的**定位与组合先发优势，不是技术壁垒**，可被复制；须持续把差异点固化进材料与可验代码。

**EN**

- **Not unique individually**: escrow, attestation, or nominal-fee models each exist in the ecosystem (SIDRA SECURE, SGWA, VERITASK, etc.).
- **Unique as a bundle**: pairing **non-custodial settlement + on-chain attestation + nominal per-service fees (value/duration/outcome-independent) + on-chain dispute resolution + PII off-chain + open verifiability** into neutral infrastructure is, across 85 registry projects checked, currently unique.
- **Reference anchor**: the closest peer, SIDRA SECURE, runs a custodial escrow + transaction-fee model and was flagged by AAOIFI on custody characterization and variable fees; MIZAN's non-custodial + nominal-per-service-fee design is the inverse solution to the same problem.
- **Honest boundary**: this "uniqueness" is a **positioning/combination first-mover advantage based on a current snapshot of public pages, not a technical moat** — it is replicable. Differentiators must be continuously anchored in materials and code-verifiable evidence.

---

## 4. 状态边界（务必保留）/ Status boundary (must retain)

**中文**：本项目为准备期材料。合约未经第三方审计、尚无测试网合约地址与交易哈希、未部署生产系统；Shariah 顾问书面意见待出。不得表述为已上线或已产生收益。结算币种申请阶段不预设，成为平台项目后按官方口径对接。

**EN**: This project is pre-launch material. Contracts are not third-party audited; there are no testnet addresses or transaction hashes yet; no production system is deployed; the Shariah board's written opinion is pending. It must not be represented as live or as generating returns. The settlement currency is not preset at the application stage and will follow official guidance once admitted.

---

> ⚠️ 高风险加密资产项目，内容仅供信息参考，不构成投资建议。DYOR。
> ⚠️ High-risk crypto asset project. For information only, not investment advice. DYOR.
