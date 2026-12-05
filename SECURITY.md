# 安全策略 / Security Policy

> 准备期骨架。正式漏洞披露流程随里程碑 4（安全审计）完善。

## 支持的版本 / Supported Versions

| 版本 | 状态 |
|---|---|
| 准备期骨架（pre-alpha） | 仅用于审阅，不用于生产 |

## 报告漏洞 / Reporting a Vulnerability

请勿在公开 issue 中披露漏洞细节。请通过以下**私密渠道**之一报告：

1. **GitHub 私有漏洞报告（首选）**：打开本仓库的 **Security** 标签页 → **Report a vulnerability**，提交内容仅维护者可见。
   - 维护者：请在仓库 `Settings → Security` 中启用 *Private vulnerability reporting* 以激活该入口。
2. **GitHub 私信**：联系维护者 [@qihui1234](https://github.com/qihui1234)，通过 GitHub DM 发送细节。

我们会在确认后尽快回复处理方案；在修复发布前请协助保密。

## 合约安全声明

- `contracts/` 下的合约为**未审计示例/占位代码**，不得直接部署到主网或用于处理真实资产。
- 正式合约须经第三方安全审计并公开审计报告后，方可用于生产。
- 平台不持有、不经手货款；任何要求你向"平台账户"直接转账的信息均非本项目行为。
