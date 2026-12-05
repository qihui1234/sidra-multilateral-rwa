# SidraStart Milestone 2 — 快速开始

## 环境要求

- **Foundry** (forge, cast, anvil): `curl -L https://foundry.paradigm.xyz | bash && foundryup`
- **Node.js** >= 20 (for Hardhat 备选)
- **Git**

## 一键安装依赖

```bash
# 进入项目根目录
cd /path/to/sidra-multilateral-rwa

# 安装 Foundry 依赖 (需要 GitHub 网络访问)
./install-deps.sh
# 或 Windows:
install-deps.bat

# 安装 Hardhat 依赖 (可选，备选测试/部署)
npm install
```

## 运行测试

```bash
# Foundry 完整测试 (推荐)
forge test -vvv

# 或使用封装脚本
./scripts/test.sh forge

# 仅运行特定合约测试
forge test --match-contract MizanEscrowTest -vv
forge test --match-contract MizanFeeTest -vv
forge test --match-contract MizanRWATest -vv

# 生成覆盖率报告
forge coverage --report lcov
# 查看 HTML 报告: genhtml lcov.info -o coverage-html

# 代码规范检查
solhint 'contracts/**/*.sol' 'contracts/**/*.sol.example'
# 或
./scripts/test.sh lint
```

## 部署到测试网

```bash
# 1. 复制环境变量模板
cp .env.example .env
# 编辑 .env 填入 TREASURY_ADDRESS, PRIVATE_KEY, RPC_URL

# 2. Foundry 部署 (推荐)
forge script scripts/Deploy.s.sol --rpc-url $RPC_URL --private-key $PRIVATE_KEY --broadcast

# 3. Hardhat 部署 (备选)
npx hardhat run scripts/deploy-hardhat.js --network sidra_testnet
```

## 项目结构

```
sidra-multilateral-rwa/
├── contracts/                    # 智能合约
│   ├── escrow/
│   │   └── MizanEscrow.sol.example      # 托管合约 (含仲裁、超时退款、暂停、UUPS)
│   ├── fee/
│   │   └── MizanFee.sol.example         # 服务费合约 (含时间锁治理、暂停、UUPS)
│   └── rwa-certificate/
│       └── MizanRWA.sol.example         # RWA 证书合约 (含转移/销毁、暂停、UUPS、ERC721)
├── test/                         # 单元测试
│   ├── escrow/MizanEscrow.t.sol
│   ├── fee/MizanFee.t.sol
│   └── rwa-certificate/MizanRWA.t.sol
├── scripts/                      # 部署/测试脚本
│   ├── Deploy.s.sol              # Foundry 部署脚本
│   ├── deploy-hardhat.js         # Hardhat 部署脚本
│   └── test.sh                   # 测试运行封装
├── .github/workflows/test.yml    # CI/CD 流水线
├── foundry.toml                  # Foundry 配置
├── hardhat.config.js             # Hardhat 配置
├── package.json                  # Node 依赖
├── remappings.txt                # Solidity 导入重映射
├── .solhint.json                 # Solhint 规则
├── .env.example                  # 环境变量模板
├── contracts/DEPLOYMENTS.md      # 部署记录表
└── docs/AUDIT.md                 # 审计报告占位
```

## 核心合约功能

### MizanEscrow (托管)
- `createDeal(seller)` — 买家创建交易，资金锁定在合约
- `release(dealId)` — 买家确认收货，资金直达卖家（平台不托管）
- `dispute(dealId)` — 任意一方发起争议
- `arbitrate(dealId, buyerWins)` — 仲裁员裁决（买家胜→退款；卖家胜→放款）
- `timeoutRefund(dealId)` — 超时后买家可申请退款
- `pause()/unpause()` — 紧急熔断
- UUPS 可升级

### MizanFee (服务费)
- `pay(service)` — 支付固定服务费（Ujrah 模式，无 Riba）
- `scheduleFeeChange(service, newFee)` — 费用管理员提议变更（48h 时间锁）
- `executeFeeChange(service)` — 时间锁过期后任意人可执行
- `cancelFeeChange(service)` — 撤销待执行变更
- `updateTreasury(newTreasury)` — 更新金库地址
- `pause()/unpause()` — 紧急熔断
- UUPS 可升级

### MizanRWA (RWA 证书)
- `mintBatch(inspectionHash)` — 铸造批次证书（仅 MINTER_ROLE）
- `transferBatch(batchId, to)` — 单笔转移（ERC721 safeTransferFrom）
- `transferBatch(from, to, batchIds[])` — 批量转移
- `burnBatch(batchId)` — 销毁证书（所有者或管理员）
- `burnBatch(batchIds[])` — 批量销毁
- `pause()/unpause()` — 紧急熔断
- UUPS 可升级
- ERC721 标准接口

## 治理与安全

| 特性 | Escrow | Fee | RWA |
|------|--------|-----|-----|
| 角色访问控制 | ✅ (ARBITRATOR_ROLE) | ✅ (FEE_MANAGER_ROLE) | ✅ (MINTER_ROLE) |
| 时间锁治理 | — | ✅ (48h) | — |
| 紧急暂停 | ✅ | ✅ | ✅ |
| UUPS 可升级 | ✅ | ✅ | ✅ |
| 重入防护 | ✅ | — | — |
| 平台不托管资金 | ✅ | — | — |
| Riba 合规 (固定费用) | — | ✅ | — |

## CI/CD 流水线

`.github/workflows/test.yml` 包含：
1. **Foundry 单元测试** - 每次 push/PR 运行 `forge test -vvv`
2. **覆盖率报告** - 生成 lcov，上传 Codecov（需配置 CODECOV_TOKEN）
3. **Hardhat 测试** - 可选，默认关闭
4. **Solhint 静态分析** - 规范检查

### Codecov 配置
1. 在 Codecov.io 关联仓库
2. 复制 Repository Upload Token
3. GitHub Settings → Secrets → Actions → 新建 `CODECOV_TOKEN`

## 常见问题

**Q: forge command not found**
```bash
curl -L https://foundry.paradigm.xyz | bash
source ~/.bashrc
foundryup
```

**Q: OpenZeppelin import not found**
```bash
./install-deps.sh
# 或手动:
forge install OpenZeppelin/openzeppelin-contracts@v5.0.2 --no-commit
forge install OpenZeppelin/openzeppelin-contracts-upgradeable@v5.0.2 --no-commit
forge install foundry-rs/forge-std@v1.9.4 --no-commit
```

**Q: 网络无法访问 GitHub**
- 使用 VPN/代理
- 或手动下载依赖到 `lib/` 目录

**Q: 测网部署失败 "TREASURY_ADDRESS not set"**
```bash
export TREASURY_ADDRESS=0xYourMultiSigAddress
# 或编辑 .env 文件
```

## 里程碑 2 验收清单

- [ ] 所有单元测试通过 (`forge test -vvv`)
- [ ] 覆盖率 ≥ 90% (`forge coverage`)
- [ ] Solhint 无错误 (`./scripts/test.sh lint`)
- [ ] 测试网部署成功，合约验证通过
- [ ] 部署记录写入 `contracts/DEPLOYMENTS.md`
- [ ] 第三方审计报告哈希记录在 `docs/AUDIT.md`
- [ ] CI/CD 流水线绿灯通过

## 下一步 (里程碑 3+)

1. **里程碑 3**: 前端集成、多语言支持、Web3 钱包连接
2. **里程碑 4**: 主网部署、监控告警、应急预案演练
3. **里程碑 5**: 生态扩展、跨链桥接、DAO 治理完善
