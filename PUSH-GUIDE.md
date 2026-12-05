# SidraStart 公开仓库 · 使用与推送说明

> 版本 v2.0 ｜ 2026-12-05 ｜ 对应门槛 4「交付物须经公开仓库可验证」
> **线上仓库：https://github.com/qihui1234/sidra-multilateral-rwa** （公开，分支 `main`）
> 本地路径：`F:\WorkBuddy\sidra-multilateral-rwa\`（已配好 `origin`，分支已改名 `main`）

---

## 一、这是什么（先说清边界）

- **线上仓库已建立并上传完成**（2026-12-05）：`https://github.com/qihui1234/sidra-multilateral-rwa`，Public、默认分支 `main`，共 **35 个文件、1 次提交**，内容为 2026-12-04 全部定稿交付物。
- 上传走的是 **GitHub REST API**（本环境 `github.com` 主站与 git 传输不通，仅 `api.github.com` 可达），因此线上是**单提交的完整快照**；本地仓库保留了 8 次迭代提交历史。**两边文件内容一致，但 Git 历史不同**——见第三节。
- 仓库内容：README（中英）、白皮书/架构/里程碑/代币/教法/隐私/FAQ 等 8 份文档、免责声明、安全与贡献规范、MIT 协议、三个合约示例（明确标注未审计）、视觉素材（主图终稿实底/透明、Logo 透明版等）。全程不碰任何真实资产、不涉及私钥。

## 二、仓库内容清单

```
sidra-multilateral-rwa/
├── README.md              # 项目概览（中英）、架构、收费、代币、里程碑、验证
├── LICENSE                # MIT（仅覆盖文档与示例代码，不构成投资要约）
├── DISCLAIMER.md          # 免责声明 8 条（中英）
├── SECURITY.md            # 安全策略 + 漏洞披露
├── CONTRIBUTING.md        # 贡献指南 + 口径红线
├── .gitignore             # 排除密钥/env/node/合约产物
├── docs/
│   ├── TOKEN.md           # Mizan 命名寓意、查重、四分法
│   ├── WHITEPAPER.md      # 白皮书骨架
│   ├── ARCHITECTURE.md    # 架构与资金流
│   ├── MILESTONES.md      # 5 阶段交付与验证清单
│   ├── PRIVACY.md         # 数据驻留与隐私
│   ├── SHARIAH.md         # 教法判定 + 监督委员会状态
│   ├── FAQ.md             # 对外统一口径（单一事实源）
│   └── AUDIT.md           # 审计/检测报告占位
├── contracts/             # 合约示例（⚠️未审计，勿部署主网）
│   ├── README.md
│   ├── DEPLOYMENTS.md     # 部署地址/交易哈希占位
│   ├── rwa-certificate/MizanRWA.sol.example
│   ├── escrow/MizanEscrow.sol.example
│   └── fee/MizanFee.sol.example
├── app/ · backend/ · scripts/   # 占位说明
└── assets/                # 3 版主图 + 1 版 Logo（AI 生成，含水印）
```

## 三、线上已就绪 · 后续怎么继续推

**已完成，无需再执行建仓步骤。** 本地 `origin` 已配置、分支已改名 `main`。

⚠️ **历史分叉提醒**：线上是 1 次提交（`2cd373f`，API 导入快照），本地是 8 次提交。直接 `git push` 会因历史不相关被拒绝。二选一：

**方案 A（推荐，保留本地完整迭代历史）**——在能直连 `github.com` 的电脑上，clone 线上仓库后把本地改动搬过去，或强制推送：
```bash
cd "F:/WorkBuddy/sidra-multilateral-rwa"
git push -u origin main --force
```
> 这会用本地 8 次提交覆盖线上那 1 次快照，**文件内容不变**，但线上提交历史被替换。执行前确认无其他人在此仓库协作。

**方案 B（保留线上历史，最省事）**——以后改文件就在 GitHub 网页编辑，或重新 clone 一份：
```bash
git clone https://github.com/qihui1234/sidra-multilateral-rwa.git
```
> 之后在这份 clone 上正常 `git add / commit / push` 即可。

**方案 C（本会话网络受限时的应急通道）**——若仍需由我代传，走 `api.github.com` 的 REST API 增量更新（本次即采用此方式），不依赖 `git push`。

> 之后若切换 SSH，把 URL 换成 `git@github.com:qihui1234/sidra-multilateral-rwa.git`。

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

已完成：正式主图（实底 v2）、主图透明底版、Logo 真透明底、全部去水印、线上仓库建立与上传。

下一步（老王点头再做）：按里程碑 2 补合约单测与部署脚本；SDA 出资计划 ≥2000；Shariah 顾问书面意见（唯一红灯）。
