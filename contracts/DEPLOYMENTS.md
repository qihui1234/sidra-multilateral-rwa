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

## 部署后必须同步的信息
1. 将 `deployments/latest.json` 内容复制到此表
2. 在区块浏览器验证合约源码（Flatten 后提交）
3. 验证链接格式：`https://explorer.sidra-chain.com/address/<ADDRESS>#code`
4. 在 `docs/AUDIT.md` 记录第三方验证结果哈希存证
