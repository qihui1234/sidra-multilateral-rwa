# 白皮书骨架 / Whitepaper (Draft Skeleton)

> 准备期骨架。正式白皮书随里程碑 1（研究与合规框架）与 Shariah 顾问意见定稿。

## 1. 摘要 / Abstract
建在 Sidra Chain 上的纯数字化链上结算与信任验证基础设施：链上结算通道 + 信任存证登记 + 透明服务层。平台不售货、不持库存、不安排物流、不开展线下业务，全部交付物为公开代码库可验的数字资产。

## 2. 问题 / Problem
跨境贸易参与方缺乏中立、可验证的结算与信任层：资金被中介托管（慢、贵、对手方风险）、验证凭证无法独立核验、收费不透明且可能触碰 Riba/Gharar、争议裁决无中立记录。

## 3. 风险与应对 / Risks & Mitigations
| 风险 | 应对 |
|---|---|
| 资金挪用 | 平台不持有货款，合约直接流转 |
| 清真存疑 | 第三方验证结果哈希上链 + 人工审核，AI 仅辅助 |
| 教法监督缺位 | 设教法监督委员会 / 聘 Shariah 顾问（对接中） |
| 费用被视为利息 | 四层固定服务费、明码标价、不随金额时间增长 |

## 4. 独特价值主张 / UVP
1. 非托管设计（Non-custodial）：资金在参与方与合约间直接流转，平台零经手
2. 可验证信任层：第三方验证与批次凭证哈希上链，公开可验、不可篡改
3. 固定费无息（Riba-free）：不随占款金额×时间增长，规避利息红线
4. 开放中立：不做库存、不与客户竞争、合约与 API 全部开源
5. Sidra 原生、KYC 就绪：基于 Sidra Chain，接入 KYCPort 身份层

## 5. 机制 / Mechanism
- 结算：Sidra 链上结算通道，合约托管、直接流转（币种申请阶段不预设）
- 存证：第三方验证结果与批次凭证哈希上链，PII 链下加密
- 服务：固定明码标价的数字服务（存证、凭证、裁决记录、通道技术服务）

## 6. 代币经济学 / Tokenomics
见 `TOKEN.md`。四分法固定，不承诺回报。

## 7. 路线图 / Roadmap
见 `MILESTONES.md`。

## 8. 合规 / Compliance
教法（AAOIFI/GSO/SMIIC 对齐）、KYC/AML、数据隐私、消费者保护。见 `SHARIAH.md`、`PRIVACY.md`。

## 9. 团队 / Team
14 职位（5 国节点 + 9 职能），按认领角色获得团队股，按里程碑释放。详见 `docs/SIDRA-START-APPLICATION.md` 岗位表。

## 11. 申请与定位说明 / Application Note
本项目按 SidraStart 准入第 5 条"纯数字化验证"要求定位为数字基础设施；对外表述见 `docs/SIDRA-START-APPLICATION.md` 与 `docs/FAQ.md`，全程不出现"库存/物流/线下业务"作为平台业务。

## 10. 免责 / Disclaimer
见根目录 `DISCLAIMER.md`。
