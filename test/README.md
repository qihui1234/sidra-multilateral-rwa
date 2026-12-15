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

## 测试点清单（对应合约 .sol 文件）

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

Hardhat 配置与测试已就位（根目录 `hardhat.config.js`、`test-hardhat/`），无需再初始化：

```bash
# 安装 Node 依赖
npm ci

# 运行 Hardhat 测试（ethers v6，走真实 ERC1967Proxy 部署）
npm test
```

## CI 集成（`.github/workflows/test.yml`）

CI 流水线已就位，包含 4 个 job：

| Job | 内容 |
|-----|------|
| Foundry Unit Tests | `forge test -vvv` → `forge coverage --report lcov` → `scripts/check-coverage.py` 强制覆盖率下限（行 ≥ 90% / 分支 ≥ 80%），可选上传 Codecov |
| Hardhat Tests | `npm ci` + `npx hardhat test` |
| Solidity Lint (Solhint) | `find contracts ... \| xargs solhint` |
| Frontend static checks | 前端静态检查 |

覆盖率由 `scripts/check-coverage.py` 直接从 `lcov.info` 解析并强制下限，不依赖 Codecov 或任何外部服务。详见 [QUICKSTART.md](../QUICKSTART.md)。

## 里程碑 2 验收标准

| 指标 | 目标 |
|------|------|
| 行覆盖率 | ≥ 90% |
| 分支覆盖率 | ≥ 80% |
| 核心不变量 | 1) Escrow 无平台托管 2) Fee 无利息逻辑 3) RWA 哈希锚定 |
| 文档同步 | DEPLOYMENTS.md 填入测试网地址与 verify 链接 |

## 注意事项

- `contracts/` 下为标准 `.sol` 合约，**未审计、勿部署主网**
- `foundry.toml` 已配置 `src = "contracts"`，Foundry 直接编译这些 `.sol` 合约，无需任何重命名
- 正式审计前，所有测试必须在**独立审计环境**重跑通过
