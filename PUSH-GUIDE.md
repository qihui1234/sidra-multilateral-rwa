# SidraStart 公开仓库 · 使用与推送说明

> 版本 v1.0 ｜ 2026-12-04 ｜ 对应门槛 4「交付物须经公开仓库可验证」
> 仓库本地路径：`F:\WorkBuddy\sidra-multilateral-rwa\`

---

## 一、这是什么（先说清边界）

- 当前会话**没有绑定 GitHub 账号**，我无法替你直接建线上仓库、push 代码。
- 我已经把**完整仓库骨架**落地到本地：README（中英）、白皮书/架构/里程碑/代币/教法/隐私/FAQ 等 8 份文档、免责声明、安全与贡献规范、MIT 协议、三个合约示例（明确标注未审计）、视觉素材、一键推送脚本。
- 你只需按第三节命令，在自己的 GitHub 账号下建仓并 push。全程不碰任何真实资产、不涉及私钥。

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

## 三、一键推送（在 Git Bash 里执行）

**第 1 步 · 本地初始化**（只需一次）
```bash
cd "F:/WorkBuddy/sidra-multilateral-rwa"
git init
git add .
git commit -m "Initial SidraStart prep-stage repo skeleton"
```

**第 2 步 · 在 GitHub 网页建空仓库**
- 打开 https://github.com/new
- Repository name 填 `sidra-multilateral-rwa`
- 选 Public（门槛 4 要求公开可验），**不要**勾选 README/LICENSE/.gitignore（本地已有，避免冲突）

**第 3 步 · 关联并推送**
```bash
git remote add origin https://github.com/<你的用户名>/sidra-multilateral-rwa.git
git branch -M main
git push -u origin main
```

> 把 `<你的用户名>` 换成你的 GitHub 账号名。若用 SSH，把 URL 换成 `git@github.com:<用户名>/sidra-multilateral-rwa.git`。

## 四、安全提醒（重要）

1. **不要**把任何 `.env`、私钥、助记词、keystore 提交进仓库——`.gitignore` 已排除，但仍请手动确认。
2. `contracts/` 下是**未审计示例**，README/SECURITY 已写明"勿部署主网"；真正部署前必须第三方审计。
3. 仓库里所有"待填"占位（部署地址、交易哈希、审计机构）按里程碑逐步补，**不要编造**。
4. 对外口径以 `docs/FAQ.md` 为单一事实源，改动前先对齐。

## 五、与提报的关系

- 提报字段「GitHub 公开仓库」填第 3 步 push 后的 URL（如 `https://github.com/<用户名>/sidra-multilateral-rwa`）。
- 平台/访客点进去能看到：项目讲什么、怎么验证、合规怎么做——正好对应门槛 4 的"数字交付物可验"。
- 当前骨架已足够支撑"仓库已建、持续更新"的状态；具体交付物随里程碑 2–5 补。

## 六、下一步（你点头我再做）

- 去水印 + 叠加标语（MIZAN 字样、List Anywhere, Sell Anywhere）生成正式主图/Logo；
- Logo 转真正透明底；
- 按里程碑 2 补合约单测与部署脚本。
