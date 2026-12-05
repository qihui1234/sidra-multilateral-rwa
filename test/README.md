# 单元测试 / Unit Tests

> 里程碑 2 交付物：三个核心合约的完整单元测试覆盖

## 目录结构

```
test/
├── rwa-certificate/
│   └── MizanRWA.t.sol          # RWA 批次证书合约测试
├── escrow/
│   └── MizanEscrow.t.sol       # 托管合约测试（核心：平台不碰钱验证）
├── fee/
│   └── MizanFee.t.sol          # 服务费合约测试（核心：Riba 红线验证）
└── README.md                   # 本文件
```

## 测试点清单（对应合约 .example 文件）

### MizanRWA (RWA 证书)
- [x] `mintBatch` 触发事件、存储数据、自增 ID
- [x] 多批次 ID 递增
- [x] `getBatch` 查询不存在批次回滚
- [x] admin = 部署者
- [ ] ERC-721/1155 扩展后的转移/销毁测试
- [ ] 管理员配置功能测试

### MizanEscrow (托管)
- [x] `createDeal` 触发事件、存储数据、金额 > 0
- [x] 零金额回滚
- [x] `release` 直接转账给卖家、状态更新
- [x] 非买家调用 release 回滚
- [x] 重复 release 回滚
- [x] 不存在 deal ID 回滚
- [x] **平台从未托管资金**（逻辑验证：payable(seller).transfer，无中间地址）

### MizanFee (服务费)
- [x] 各服务费需精确支付定额
- [x] 五大服务费均为正数
- [x] 金额不精确回滚
- [x] 未知服务回滚
- [x] **费用不随金额/时间变化**（Riba 红线：flatFee 常量验证）
- [x] treasury 正确收到费用

## 运行方式

### Foundry/Forge（推荐，Solidity 原生）
```bash
# 安装 Foundry
curl -L https://foundry.paradigm.xyz | bash
foundryup

# 运行全部测试
forge test -vvv

# 只跑某合约
forge test --match-contract MizanRWATest -vv
forge test --match-contract MizanEscrowTest -vv
forge test --match-contract MizanFeeTest -vv

# 生成覆盖率报告
forge coverage --report lcov
```

### Hardhat（JS/TS 生态）
```bash
# 初始化（首次）
npm init -y
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npx hardhat init

# 将 contracts/ 下的 .example 重命名为 .sol 并放入 contracts/
# 将 test/ 下的 .t.sol 适配为 JS/TS 测试（或用 hardhat-forge 插件直跑）

npx hardhat test
npx hardhat coverage
```

## CI 集成建议（.github/workflows/test.yml）

```yaml
name: Unit Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: foundry-rs/foundry-toolchain@v1
        with: { version: nightly }
      - run: forge test -vvv
```

## 里程碑 2 验收标准

| 指标 | 目标 |
|------|------|
| 行覆盖率 | ≥ 90% |
| 分支覆盖率 | ≥ 80% |
| 核心不变量 | 1) Escrow 无平台托管 2) Fee 无利息逻辑 3) RWA 哈希锚定 |
| 文档同步 | DEPLOYMENTS.md 填入测试网地址与 verify 链接 |

## 注意事项

- 当前 `contracts/` 下为 `.example` 后缀，**未审计、勿部署主网**
- 测试编译需将 `.example` 重命名为 `.sol`，或在 `foundry.toml` 配置 `src = "contracts"` + 文件名匹配
- 正式审计前，所有测试必须在**独立审计环境**重跑通过
