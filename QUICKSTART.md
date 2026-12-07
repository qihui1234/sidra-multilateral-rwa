# SidraStart Milestone 2 — 快速开始

## 环境要求

- **Foundry** (forge, cast, anvil): `curl -L https://foundry.paradigm.xyz | bash && foundryup`
- **Node.js** >= 22（Hardhat 的 EDR 原生模块要求；仅跑 Foundry 时不需要）
- **Git**
- **Python 3**（仅用于解析覆盖率报告）

## 一键安装依赖

```bash
# 进入项目根目录
cd /path/to/sidra-multilateral-rwa

# 安装 Foundry 依赖 (需要 GitHub 网络访问)
./install-deps.sh
# 或 Windows:
install-deps.bat

# 安装 Hardhat 依赖 (备选测试/部署)
npm ci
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
# 打印真实的行/分支覆盖率数字（CI 用的就是同一步，不依赖 Codecov）
python3 scripts/check-coverage.py lcov.info
# 查看 HTML 报告: genhtml lcov.info -o coverage-html

# 代码规范检查（glob 必须用双引号：Windows 下 npm 走 cmd.exe，单引号会被当成字面量导致 "No files to lint"）
npm run lint
# 或
./scripts/test.sh lint
# CI 在 Linux 上用等价的 `find contracts ... | xargs solhint` 扫描同一批文件

# Hardhat 测试（ethers v6，走真实 ERC1967Proxy 部署）
npm test
```

## 部署到测试网

```bash
# 1. 复制环境变量模板
cp .env.example .env
# 编辑 .env 填入 TREASURY_ADDRESS, PRIVATE_KEY, RPC_URL

# 2. Foundry 部署 (推荐)
forge script scripts/Deploy.s.sol --rpc-url $RPC_URL --private-key $PRIVATE_KEY --broadcast

# 3. Hardhat 部署 (备选)
# 注意：hardhat.config.js 中 sidra_testnet / sidra_mainnet 的 RPC URL 与 chainId
# 目前是占位值（*.example.com / 12345、12346），真实部署前必须先填入官方参数。
npx hardhat run scripts/deploy-hardhat.js --network sidra_testnet
```

## 项目结构

```
sidra-multilateral-rwa/
├── contracts/                    # 智能合约（唯一源码，.sol 后缀）
│   ├── escrow/
│   │   └── MizanEscrow.sol      # 托管合约 (含仲裁、超时退款、暂停、UUPS)
│   ├── fee/
│   │   └── MizanFee.sol         # 服务费合约 (含 48h 费率变更延迟、暂停、UUPS)
│   └── rwa-certificate/
│       └── MizanRWA.sol         # RWA 证书合约 (含转移/销毁、暂停、UUPS、ERC721)
├── test/                         # Foundry 单元测试 (.t.sol)
│   ├── escrow/MizanEscrow.t.sol
│   ├── fee/MizanFee.t.sol
│   └── rwa-certificate/MizanRWA.t.sol
├── test-hardhat/                 # Hardhat 测试 (.test.js, ethers v6)
├── scripts/                      # 部署/测试/工具脚本
│   ├── Deploy.s.sol              # Foundry 部署脚本
│   ├── deploy-hardhat.js         # Hardhat 部署脚本
│   ├── prepare-hardhat.js        # 把合约镜像到 hardhat-contracts/ 并注入 ERC1967Proxy 编译入口
│   ├── check-coverage.py         # 解析 lcov.info 并强制覆盖率阈值
│   └── test.sh                   # 测试运行封装
├── hardhat-contracts/            # 由 prepare-hardhat.js 生成，已 gitignore
├── .github/workflows/test.yml    # CI/CD 流水线
├── foundry.toml                  # Foundry 配置
├── hardhat.config.js             # Hardhat 配置
├── package.json / package-lock.json  # Node 依赖（npm ci）
├── remappings.txt                # Solidity 导入重映射
├── .solhint.json                 # Solhint 规则
├── .env.example                  # 环境变量模板
├── contracts/DEPLOYMENTS.md      # 部署记录表
└── docs/AUDIT.md                 # 审计报告占位
```

## 核心合约功能

### MizanEscrow (结算托管)
- `createDeal(counterparty)` — 参与方 A 创建结算托管，资金锁定在合约
- `release(dealId)` — 参与方确认后，资金直达参与方 B（平台不托管）
- `dispute(dealId)` — 任意一方发起争议
- `arbitrate(dealId, partyAWins)` — 仲裁员裁决（A 胜→退款；B 胜→放款）
- `timeoutRefund(dealId)` — 超时后参与方 A 可申请退款
- `updateDefaultTimeout(newTimeout)` — 管理员调整后续交易的默认超时
- `pause()/unpause()` — 紧急熔断
- UUPS 可升级（通过 ERC1967Proxy 部署，实现合约已禁用初始化器）

### MizanFee (服务费)
- `pay(service)` — 支付固定服务费（Ujrah 模式，无 Riba）
- `scheduleFeeChange(service, newFee)` — 费用管理员提议变更（48h 延迟）
- `executeFeeChange(service)` — 延迟到期后任意人可执行
- `cancelFeeChange(service)` — 撤销待执行变更
- `updateTreasury(newTreasury)` / `setTimelock(newTimelock)` — 管理员配置
- `pause()/unpause()` — 紧急熔断
- UUPS 可升级

### MizanRWA (RWA 证书)
- `mintBatch(inspectionHash)` — 铸造批次证书（仅 MINTER_ROLE）
- `transferBatch(batchId, to)` — 单笔转移（ERC721 safeTransferFrom）
- `transferBatch(from, to, batchIds[])` — 批量转移（最多 100 项）
- `burnBatch(batchId)` — 销毁证书（所有者或管理员）
- `burnBatch(batchIds[])` — 批量销毁（最多 100 项）
- `pause()/unpause()` — 紧急熔断
- UUPS 可升级
- ERC721 标准接口（标准转账同样同步 batchOwner）

## 治理与安全

| 特性 | Escrow | Fee | RWA |
|------|--------|-----|-----|
| 角色访问控制 | ✅ (ARBITRATOR_ROLE) | ✅ (FEE_MANAGER_ROLE) | ✅ (MINTER_ROLE) |
| 费率变更延迟 | — | ✅ (48h 时间戳，非 TimelockController 合约) | — |
| 紧急暂停 | ✅ | ✅ | ✅ |
| UUPS 可升级 | ✅ | ✅ | ✅ |
| 重入防护 | ✅ | ✅ (`pay` nonReentrant) | — |
| 平台不托管资金 | ✅ | — | — |
| Riba 合规 (固定费用) | — | ✅ | — |

## CI/CD 流水线

`.github/workflows/test.yml` 包含 3 个 job：

| Job | 内容 |
|---|---|
| Foundry Unit Tests | `forge test -vvv` → `forge coverage --report lcov` → `scripts/check-coverage.py` 强制覆盖率下限 → 可选上传 Codecov |
| Hardhat Tests | `npm ci` + `npx hardhat test`（已启用） |
| Solidity Lint (Solhint) | `find contracts ... \| xargs solhint` |

覆盖率数字由 `scripts/check-coverage.py` 直接从 `lcov.info` 解析，写入 GitHub job summary，
并按 workflow 里的 `MIN_LINE_COVERAGE=90` / `MIN_BRANCH_COVERAGE=80` 强制下限；低于下限 CI 直接失败。
这一步完全在本地完成，**不依赖 Codecov 或任何外部服务**。

> 当前实测（111 个测试）：行 **99.15%**（233/235）、分支 **86.90%**（73/84）；
> 三个业务合约分别 100% / 100% / 97.40%。
> 早期合约用 `.sol.example` 后缀时，Foundry coverage 完全跳过合约本体，报告里只有
> 2 个测试文件、假的「100%」——改用标准 `.sol` 后缀后才是真实数据。

### Codecov 配置（可选增强）

Codecov 上传只是锦上添花，不影响上面的覆盖率校验：
1. 在 Codecov.io 关联仓库，复制 Repository Upload Token
2. GitHub Settings → Secrets → Actions → 新建 `CODECOV_TOKEN`
3. 配置后每次 push 自动上传；**上传失败会让 CI 直接失败**（`fail_ci_if_error: true`）

未配置 token 时 CI 会打印一条明确的 notice 并跳过上传，不会再出现
"上传失败却被 `fail_ci_if_error: false` 吞掉、CI 仍显示绿灯"的情况。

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
- 或手动下载依赖到 `lib/` 目录（CI 也是用 `git clone` 装到 `lib/`）

**Q: Hardhat 编译报 `@nomicfoundation/edr` native binding 缺失**
- 确认 Node.js >= 22，然后删除 `node_modules` 重新 `npm ci`
- `package-lock.json` 必须在干净环境、用官方 `registry.npmjs.org` 生成，否则会只记录单一平台的 EDR 包

**Q: 测网部署失败 "TREASURY_ADDRESS not set"**
```bash
export TREASURY_ADDRESS=0xYourMultiSigAddress
# 或编辑 .env 文件
```

## 里程碑 2 验收清单

- [ ] 所有单元测试通过 (`forge test -vvv`)
- [ ] 覆盖率报告由 CI 生成并强制 **行 ≥90%、分支 ≥80%**（当前实测 99.15% / 86.90%）
- [ ] Solhint 无错误 (`npm run lint`)
- [ ] 测试网部署成功，合约验证通过
- [ ] 部署记录写入 `contracts/DEPLOYMENTS.md`
- [ ] 第三方审计报告哈希记录在 `docs/AUDIT.md`
- [ ] CI/CD 流水线绿灯通过

## 下一步 (里程碑 3+)

1. **里程碑 3**: 前端集成、多语言支持、Web3 钱包连接
2. **里程碑 4**: 主网部署、监控告警、应急预案演练
3. **里程碑 5**: 生态扩展、跨链桥接、DAO 治理完善
