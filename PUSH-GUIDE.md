# SidraStart 公开仓库 · 使用与推送说明

> 版本 v2.1 ｜ 2026-12-06 ｜ 对应门槛 4「交付物须经公开仓库可验证」
> **线上仓库：https://github.com/qihui1234/sidra-multilateral-rwa** （公开，分支 `main`）
> 本地路径：`F:\WorkBuddy\sidra-multilateral-rwa\`（已配好 `origin`，分支 `main`）

---

## 一、这是什么（先说清边界）

- **线上仓库已建立并持续更新**：`https://github.com/qihui1234/sidra-multilateral-rwa`，Public、默认分支 `main`。截至 2026-12-06 已有多笔增量提交，CI（Foundry 单测、Hardhat 测试、Solhint）全绿。
- **推送方式**：本环境 `github.com` 主站与 git 传输经常被重置，只有 `api.github.com` 稳定可达，因此改动走 **GitHub REST API 增量提交**（blob → tree → commit → 更新 ref），不依赖 `git push`。
  ⚠️ 由此产生一个长期事实：**远程提交对象与本地提交内容一致，但哈希不同、历史不同步**。所以本地 HEAD 不能当作远程的祖先，**不要从本地强推**（见第三节）。
  - ✅ **2026-12-15 更新**：实测 git 传输可用（`git clone` / 快进 `git push` 成功，仅间歇性重置、重试可恢复）；而本环境 api.github.com 的部分端点异常（`PUT /git/refs` 报 422 "Reference does not exist"、`POST /git/refs` 假 201 未建 ref、`pulls/merge` 报 404）。**此后推送以 `git push`（快进）为主、REST API 兜底**；"禁止 force push" 规矩不变。工作副本：`F:\WorkBuddy\mizan-adoption\git-work\sidra-multilateral-rwa\`。
- 仓库内容：README（中英）、白皮书/架构/里程碑/代币/教法/隐私/FAQ 等文档、免责声明、安全与贡献规范、MIT 协议、三个合约示例（明确标注未审计）、Foundry/Hardhat 单测与部署脚本、CI 流水线、视觉素材。全程不碰任何真实资产、不涉及私钥。

## 二、仓库内容清单

```
sidra-multilateral-rwa/
├── README.md              # 项目概览（中英）、架构、收费、代币、里程碑、验证
├── QUICKSTART.md          # 环境安装、测试、部署、覆盖率、CI 说明
├── LICENSE                # 标准 MIT（2026-12-15 起；许可范围与"不构成投资要约"说明见 DISCLAIMER「许可声明」）
├── DISCLAIMER.md          # 免责声明 8 条（中英）
├── SECURITY.md            # 安全策略 + 漏洞披露
├── CONTRIBUTING.md        # 贡献指南 + 口径红线
├── .gitignore             # 排除密钥/env/node/合约产物与生成目录
├── docs/                  # TOKEN / WHITEPAPER / ARCHITECTURE / MILESTONES /
│                          # PRIVACY / SHARIAH / FAQ / AUDIT
├── contracts/             # 合约示例（⚠️未审计，勿部署主网）
│   ├── README.md
│   ├── DEPLOYMENTS.md     # 部署地址/交易哈希占位
│   ├── rwa-certificate/MizanRWA.sol
│   ├── escrow/MizanEscrow.sol
│   └── fee/MizanFee.sol
├── test/                  # Foundry 单测 (.t.sol)
├── test-hardhat/          # Hardhat 单测 (.test.js)
├── scripts/               # Deploy.s.sol / deploy-hardhat.js /
│                          # prepare-hardhat.js / check-coverage.py / test.sh
├── .github/workflows/     # CI：Foundry + Hardhat + Solhint
├── package.json · package-lock.json · foundry.toml · remappings.txt
├── app/ · backend/        # 占位说明
└── assets/                # 3 版主图 + 1 版 Logo（AI 生成，含水印）
```

## 三、后续怎么继续推

**已完成建仓，无需再执行建仓步骤。**

⚠️ **不要执行 `git push --force`。** 远程历史由 API 增量提交构成，与本地历史不同源；强推会覆盖线上已验证的提交历史。下面两条路径二选一：

**方式 A（本环境，推荐）**——继续走 `api.github.com` 的 REST API 增量更新：
把改动文件逐个创建 blob、基于远程当前 tree 生成新 tree、创建 commit、更新 `refs/heads/main`。这样不会分叉，也不需要强推。改完让 CI 跑一轮确认全绿。

**方式 B（在能直连 `github.com` 的机器上）**——以远程为准重新 clone，再正常提交：
```bash
git clone https://github.com/qihui1234/sidra-multilateral-rwa.git
cd sidra-multilateral-rwa
# 正常 git add / commit / push 即可，不要 --force
```
若本地已有未推送的改动，把差异导出成 patch 应用到这份 clone 上，而不是强推本地分支。

> 切换 SSH 时把 URL 换成 `git@github.com:qihui1234/sidra-multilateral-rwa.git`。

## 四、安全提醒（重要）

1. **不要**把任何 `.env`、私钥、助记词、keystore 提交进仓库——`.gitignore` 已排除，但仍请手动确认。
2. `contracts/` 下是**未审计示例**，README/SECURITY 已写明"勿部署主网"；真正部署前必须第三方审计。
3. 仓库里所有"待填"占位（部署地址、交易哈希、审计机构）按里程碑逐步补，**不要编造**。
4. 对外口径以 `docs/FAQ.md` 为单一事实源，改动前先对齐。

## 五、与提报的关系

- 提报字段「GitHub 公开仓库」填：**`https://github.com/qihui1234/sidra-multilateral-rwa`**（已可访问）。
- 平台/访客点进去能看到：项目讲什么、怎么验证、合规怎么做——正好对应门槛 4 的"数字交付物可验"。
- 当前仓库已足够支撑"仓库已建、持续更新"的状态；具体交付物随里程碑 2–5 补。

## 六、已完成 / 下一步

已完成：正式主图与 Logo、线上仓库建立与上传；Foundry 117 个单测 + Hardhat 3 个烟测 + Solhint 全绿；UUPS 代理部署、覆盖率本地校验、Codecov 条件上传、文档与代码对齐。

下一步（老王点头再做）：测试网真实 RPC/chainId 接入与部署、第三方安全审计、SDA 出资计划 ≥2000、Shariah 顾问书面意见（唯一红灯）。
