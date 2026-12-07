# 智能合约 / Smart Contracts

> ⚠️ **未审计示例/占位代码（pre-alpha）**。仅示意资金流与权限设计，**不得直接部署主网或处理真实资产**。正式合约须经第三方安全审计并公开报告后使用。

## 目录 / Layout

| 目录 | 职责 | 关键设计 |
|---|---|---|
| `rwa-certificate/` | 批次存证凭证铸造、第三方验证结果哈希上链 | 一批次一凭证；链上仅存哈希；PII 不上链 |
| `escrow/` | 结算托管、条件释放 | **平台不持有货款**；资金在结算参与方与合约间流转 |
| `fee/` | 数字服务费结算 | 固定费率、明码标价；**不随占款金额×时间增长**（避 Riba） |
| `../test/` | 单元测试（里程碑 2 交付） | 覆盖三合约核心逻辑、不变量验证、事件断言 |
| `../scripts/` | 部署与测试运行脚本 | Foundry + Hardhat 双栈，CI 就绪 |

## 设计红线 / Invariants

1. 合约中不得存在"平台钱包 custody 用户货款"的路径。
2. 费用函数不得含 `amount × time` 型计息逻辑。
3. 所有写操作需权限控制与事件日志。
4. PII 不入链，仅存哈希。

## 单元测试（里程碑 2）

- 框架：Foundry/Forge (`.t.sol`) + Hardhat (JS/TS 备选)
- 运行：`./scripts/test.sh forge` 或 `forge test -vvv`
- 测试点：见 `../test/README.md`（覆盖三合约核心逻辑、Escrow 无托管验证、Fee Riba 红线验证）
- CI：建议 `.github/workflows/test.yml` 集成 `forge test`

## 部署记录

见 `DEPLOYMENTS.md`（当前为空，获批后按里程碑填测试网/主网地址与交易哈希）。
