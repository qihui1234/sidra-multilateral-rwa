# 里程碑与交付 / Milestones & Deliverables

> 与项目页 5 阶段里程碑对齐（预算合计 $30,000，周期合计 8 个月）。

| 阶段 | 名称 | 周期 | 预算 | 主要数字交付物 | 验证方式 |
|---|---|---|---|---|---|
| 1 | 研究与合规框架 | 2 月 | $8,000 | 合规框架、教法论证、架构设计 | 本仓库 docs 提交 |
| 2 | MVP 发展 | 2 月 | $6,000 | RWA 凭证/托管/收费合约（测试网）、API、单元测试、部署脚本、CI | 测试网地址 + 交易哈希、测试覆盖率报告、部署记录 |
| 3 | 试点启动与用户测试 | 1.5 月 | $5,000 | 试点报告、测试记录 | 测试网交易 + 报告 |
| 4 | 扩展基础设施与安全性 | 1.5 月 | $5,000 | 安全审计、监控脚本 | 审计报告 + release tag |
| 5 | 完整平台启动与市场推广 | 1 月 | $6,000 | 主网部署、版本发布 | 主网地址 + release |

## 交付物可验清单 / Verification Checklist

- [ ] 合约部署地址（测试网）+ 交易哈希 → `contracts/DEPLOYMENTS.md`
- [ ] **单元测试覆盖率报告** → `forge coverage --report lcov` 生成 `lcov.info`，由 `scripts/check-coverage.py` 解析并写入 CI job summary；下限在 workflow 的 `MIN_LINE_COVERAGE` / `MIN_BRANCH_COVERAGE` 中配置并强制，低于下限 CI 失败（不依赖 Codecov）
- [ ] **部署脚本与部署记录** → `scripts/Deploy.s.sol` + `deployments/latest.json`
- [ ] 每阶段 commit / release tag（本仓库 Git 历史）
- [ ] 第三方检测报告上链哈希 → `docs/AUDIT.md`
- [ ] 安全审计报告（阶段 4）

> 当前全部为准备期骨架，上述条目均待里程碑推进后填入。
