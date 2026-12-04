# 脚本 / Scripts

> 准备期占位。按里程碑 2 起补部署与测试脚本。

## 计划 / Planned

- `deploy_testnet.sh` — 部署三个合约到 Sidra Testnet 并输出地址/交易哈希
- `verify.sh` — 在浏览器验证合约源码
- `test.sh` — 跑单元测试（含 Riba 不变量检查、资金流不经过平台检查）

## 测试红线 / Test Invariants

1. 资金流不得经过平台钱包（除固定服务费外）。
2. 费率函数对同一服务在不同金额/时间下返回相同值。
3. PII 不上链断言。
