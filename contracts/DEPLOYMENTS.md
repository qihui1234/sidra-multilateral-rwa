# 部署记录 / Deployments

> 准备期占位。获批后按里程碑填入。
> 里程碑 2：完成单元测试、测试网部署、验证链接、部署记录写入此表。
> 部署脚本：`scripts/Deploy.s.sol` (Foundry) / `scripts/deploy-hardhat.js` (Hardhat)
> 测试运行：`./scripts/test.sh forge` 或 `forge test -vvv`

| 网络 | 合约 | 地址 | 验证链接 | 部署交易哈希 | 阶段 |
|---|---|---|---|---|---|
| Sidra Testnet | RWA Certificate | 待填 | 待填 | 待填 | 2 |
| Sidra Testnet | Escrow | 待填 | 待填 | 待填 | 2 |
| Sidra Testnet | Fee | 待填 | 待填 | 待填 | 2 |
| Sidra Mainnet | — | 待填 | 待填 | 待填 | 5 |

## 当前状态（申请阶段）

- `deployments/latest.json` 当前记录的是**本地 Hardhat 测试链**（network: hardhat，chainId: 31337）的部署地址，用于端到端脚本验证，**不是 Sidra 测试网地址**。
- Sidra 测试网 / 主网地址**尚未部署、尚未填写**，这是申请阶段的预期状态，不代表功能缺失。
- APP 会自动从后端 `/api/config` 读取 `deployments/latest.json`；填入测试网地址后，前端无需改代码即可指向新合约。

## 测试网接入清单 / Testnet onboarding checklist

获批拿到 Sidra 测试网访问权限后，按顺序做：

1. **RPC 与链参数**：拿到测试网 RPC URL、chainId、原生币符号与区块浏览器地址；写入部署脚本与前端网络配置（`app/` 的网络栏目与钱包切换）。
2. **部署三个合约**：用测试网账户运行 `scripts/Deploy.s.sol`（Foundry）或 `scripts/deploy-hardhat.js`（Hardhat），部署 RWA / Escrow / Fee 的代理与实现，记录代理地址。
3. **配置角色**：给指定仲裁地址授予 `ARBITRATOR_ROLE`（Escrow），给存证服务地址授予 `MINTER_ROLE`（RWA）；否则 APP 的裁决与铸造操作会被权限拦截。
4. **回填地址**：把测试网代理地址写进 `deployments/latest.json` 的 `escrow / fee / rwa / treasury` 字段，并把 `network` 改为 Sidra 测试网、`chainId` 改为真实值。
5. **浏览器验证**：在区块浏览器验证三个合约源码，复制验证链接填入上表。
6. **端到端冒烟**：用测试网币跑一遍 createDeal → payFee → release，以及 mintBatch / getBatch、dispute / arbitrate / timeoutRefund；把交易哈希记入里程碑 3 的试点报告。
7. **文档同步**：更新 `docs/AUDIT.md`（第三方验证哈希）、`docs/MILESTONES.md`（阶段状态）、本文件表格。

## 部署后必须同步的信息
1. 将 `deployments/latest.json` 内容复制到此表
2. 在区块浏览器验证合约源码（Flatten 后提交）
3. 验证链接格式：`https://explorer.sidra-chain.com/address/<ADDRESS>#code`
4. 在 `docs/AUDIT.md` 记录第三方验证结果哈希存证
