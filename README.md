# On-Chain Trade Settlement & Trust Verification Infrastructure
# 链上贸易结算与信任验证数字基础设施

> SidraStart 项目公开仓库 ｜ 状态：**准备期（Prep）/ 仓库已上线** ｜ 最近更新：2026-12-15
> 申请提案见 `docs/SIDRA-START-APPLICATION.md`（按 SidraStart 申请表字段准备，定位为纯数字化基础设施）。
> 线上地址：https://github.com/qihui1234/sidra-multilateral-rwa （Public，分支 `main`）
> 本仓库用于让社区与审核方**验证数字交付物**。当前内容为准备期骨架，合约与 App 均为未审计的示例/占位，**不代表已上线的生产系统**。

---

## 1. 项目简介 / Overview

**中文**：一个建在 Sidra Chain 上的**纯数字化链上结算与信任验证基础设施**。提供三项可验证的数字服务：①链上结算通道（合约托管，资金在参与方与合约间直接流转，平台不持有、不经手货款）；②信任存证登记（第三方验证结果与批次凭证哈希上链，隐私数据链下加密）；③透明服务层（按服务名目明码标价的名义定额，与交易金额、占款金额、锁定时长、成交结果均无关，费率参照服务成本基准）。平台不售货、不持有库存、不安排物流、不开展任何线下业务；底层商业义务由参与方自行履行，MIZAN 只提供可验证的数字结算与信任层。全部交付物为数字资产——智能合约、API、链上记录——均在公开代码库与区块浏览器可验证。

**English**: A **fully digital on-chain settlement and trust-verification infrastructure** built on Sidra Chain. Three verifiable digital services: (1) an on-chain settlement channel where value flows directly between counterparties and smart contracts — the platform never holds or custodies funds; (2) a trust attestation registry anchoring third-party verification hashes and batch credentials on-chain while personal data stays encrypted off-chain; (3) a transparent service layer with published nominal fees per named service, independent of transaction value, occupied amount, holding duration and settlement outcome, with tariffs referenced to documented service costs. The platform does not sell products, hold inventory, arrange logistics, or conduct any offline business. All deliverables are digital assets — smart contracts, APIs, on-chain records — publicly verifiable in the open-source repository and on-chain explorer.

**核心定位 / Positioning**
- 平台角色 = 链上结算与信任验证基础设施提供方（不是卖方 / 买方 / 库存方 / 物流方）
- 纯数字化：交付物全部是公开代码库可验的数字资产，无实体产品/库存/线下业务科目
- 任意国家的参与方均可接入 / Open to counterparties anywhere

---

## 2. 架构 / Architecture

```
Buyer / Seller (Web App, KYC via KYCPort)
        │
        ▼
   Backend API  ── 结算记录索引 / 争议裁决记录（链下加密库）
        │
        ▼
Smart Contracts (Sidra Chain)
   ├── RWA Attestation   批次凭证铸造 / 第三方验证哈希上链存证
   ├── Escrow            结算托管（平台不持有货款）
   └── Fee               明码标价的数字服务结算
        │
        ▼
  链上凭证 & 交易记录（公开可验）
```

- 链上只存哈希 / 凭证与交易记录；个人身份信息（PII）不上链，加密存于链下。
- 权威状态以链上合约为准，链下索引仅供查询。
- 结算通道币种与官方规则：申请阶段不预设、不写死，成为平台项目后按官方口径对接。

### 当前演示入口与迁移目标 / Current demo entry vs. migration target

> 仓库内存在两套技术栈，请勿混淆——它们是「现在能跑的演示」与「下一阶段的迁移目标」的关系，不是重复建设。

| 层次 | 当前演示入口（可运行） | 下一阶段迁移目标（骨架 / 未接线） |
|---|---|---|
| 前端 | `app/`（原生 JS + ethers.js v6，同源托管，当前实际演示的 APP） | `apps/web/`（React + wagmi/viem + Vite + Tailwind，尚未接线） |
| 后端 | `backend/`（Express，`/api/config` + `/api/orders`，JSON 订单簿） | `services/api/`（TypeScript BFF，预留 `/api/disputes`、`/api/batches`） |

- **审核方请先看 `app/` + `backend/`**：这是当前唯一能跑通 createDeal → payFee → release 主线的组合，启动方式见 `QUICKSTART.md` 与 `start-backend.bat`。
- `apps/web/` 与 `services/api/` 是同一套业务的工程化升级方向，保留代码以展示路线图，但**当前不作为演示入口，也不代表已交付功能**。
- 迁移完成后会更新本表并把演示入口切到 `apps/web/`，届时 `app/` 归档为参考实现。

---

## 3. 收费原则 / Fee Principles

- 注册、实名、上架、基础凭证：**免费**（聚人）
- 检测上链、优先展示、纠纷仲裁、批次凭证铸造、结算通道技术服务、节点年费：**明码标价、按服务收费**
- **不随占款金额与时间增长**（规避 Riba 红线），不承诺固定回报或升值。

---

## 4. 代币与股权 / Token & Equity

平台自有代币 **Mizan（MIZAN，天平通证）**，寓意《古兰经》55:7 的"天平（الميزان）"——秉公称量、不逾越法度。详见 `docs/TOKEN.md`。

官方固定四分法（项目方不可更改）：

| 池 | 占比 | 说明 |
|---|---|---|
| Sidra Holding | 16.5% | 官方留存 |
| SDA Investment | 16.5% | 面向全体 SDA 出资人，按出资占比分配 |
| Cash Investment | 33% | 现金投资池 |
| Team Shares | 34% | 按认领角色获得，按里程碑释放 |

个人 SDA 出资人预估份额 =（个人 SDA ÷ 项目 SDA 总额）× 16.5%。**不承诺保本、固定回报或升值。**

---

## 5. 里程碑与对应交付 / Milestones & Deliverables

| 阶段 | 名称 | 主要数字交付物 |
|---|---|---|
| 1 | 研究与合规框架 | 合规框架文档、教法论证、架构设计 |
| 2 | MVP 数字基础设施 | 存证 / 结算 / 服务合约（测试网）、API、单元测试、部署脚本、CI |
| 3 | 试点启动与验证测试 | 测试网交易哈希、链上存证样本、试点报告 |
| 4 | 基础设施扩展与安全 | 安全审计、监控脚本 |
| 5 | 完整平台启动与市场推广 | 主网部署、版本发布记录 |

详见 `docs/MILESTONES.md`。

---

## 6. 如何验证 / Verification

> 当前为准备期骨架，**尚无测试网合约地址与交易哈希**。获批后按里程碑逐步填入：

- 测试网合约地址与 `verify` 链接：`contracts/DEPLOYMENTS.md`（待填）
- 部署与测试命令：`scripts/Deploy.s.sol`（Foundry） / `scripts/deploy-hardhat.js`（Hardhat） / `./scripts/test.sh`
- 单元测试：`test/` 目录（里程碑 2 交付，Foundry `.t.sol`）
- 第三方验证结果上链哈希存证：`docs/AUDIT.md`（待填）
- 希德拉官方入口（官网 / RPC / 浏览器 / 生态服务）：`docs/SIDRA-LINKS.md`
- 生态竞争格局实测（11,625 个已发布项目 / 86 个已上线 / 强同构项 0 个已上线）：`docs/COMPETITION-LANDSCAPE.md`
- 85 个已上线代币持币集中度实测（链上真实持仓 / 模板化控盘结构）：`docs/TOKEN-HOLDER-CONCENTRATION.md`
- 85 个代币部署模板取证（字节码 100% 相同 / 初始铸造 / owner 可增发可暂停）：`docs/TOKEN-DEPLOYMENT-TEMPLATE-FORENSICS.md`
- 四分法 × 链上实测差距分析（申报口径 vs 链上执行 / cap 与 vesting 缺口）：`docs/TOKEN-ALLOCATION-GAP-ANALYSIS.md`
- 四分法与投资者的真实关系（平台公示口径 vs 链上结算 / GDBN 663 出资人 0 到账实证）：`docs/SIDRASTART-ALLOCATION-AND-INVESTORS.md`
- SidraStart 全生命周期（立项 → 审核 → 打分 → 募集 → 部署 → 结算；GSO 总分不可复算实证）：`docs/SIDRASTART-LIFECYCLE-REVIEW-SCORING.md`
- 提交后评分预测（GSO 76–79 逐维推演 / Funding Required 差 200 倍风险 / 标准编号更正记录）：`docs/SIDRASTART-SUBMISSION-SCORE-PREDICTION.md`
- 3C 品类论证的来源检验与修正（生态内 4 个实物贸易项目 Problem 命中 0/4 / ERAI 1,055 件 / EU DPP 2027-02 强制）：`docs/3C-CATEGORY-CLAIM-VALIDATION.md`
- 风险 ↔ 价值主张互证矩阵（风险 7 类压到 5 类 / 与 UVP 五条主张 1:1 对位 / 两处过度声明修正）：`docs/RISK-UVP-CROSS-ARGUMENT.md`
- 申请成功后代币用途分析（生态 GLNs 实例 / 三层错位 / 阶段二四项落地用途）：`docs/MIZAN-TOKEN-UTILITY-AFTER-APPROVAL.md`
- 推出时机判断（申请≠上线 / 外部赛道窗口 / 5 门槛只过 1 条 / 建议分三阶段）：`docs/SIDRASTART-TIMING-ASSESSMENT.md`
- 代币交易口径决议（撤销"不可交易" / 效用限定 + 不承诺价值/不做市 + 可在 SidraDex 自由转让 / 与平台叙事对齐）：`docs/TOKEN-TRADABILITY-POSITION.md`
- 每阶段 commit / release tag：本仓库 Git 历史

---

## 7. 合规 / Compliance

- 教法合规论证与 Shariah 顾问意见：`docs/SHARIAH.md`（顾问对接中，书面意见待出）
- 服务费率成本基准（名义定额的成本参照 / 单位经济现实）：`docs/FEE-COST-BASIS.md`
- 服务费与交付绑定（**已实施**：预存 → 交付确认 → 48h 窗口 → 条件放行/超时退款）：`docs/FEE-DELIVERY-BINDING-DESIGN.md`
- 数据驻留与隐私策略：`docs/PRIVACY.md`
- 免责声明 8 条：`DISCLAIMER.md`
- 安全与漏洞披露：`SECURITY.md`

---

## 8. 贡献与联系 / Contributing & Contact

见 `CONTRIBUTING.md`。本仓库为准备期骨架，欢迎审阅与提 issue；正式贡献指南随里程碑推进完善。

- 本仓库**接受公开 issue 与 pull request**：外部贡献一律走 PR 通道，由维护者逐条审核后合并；贡献者列表中出现的外部账号即来自此类已合并 PR，不代表与项目方存在雇佣、投资或团队关系（详见 `CONTRIBUTING.md`「外部贡献如何被接受」）。
- 代码以 MIT 许可开放（`LICENSE`），便于审核方验证；**"MIZAN / ميزان"等名称与标识不在许可授予范围内**，外部项目使用须事先取得书面许可，衍生版本须保留原版权与许可声明并注明非官方。

---

> ⚠️ 本项目为高风险加密资产项目，内容仅供信息参考，不构成投资建议。请自行研究（DYOR），可能损失全部本金。
