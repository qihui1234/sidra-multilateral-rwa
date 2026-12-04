# 技术架构 / Architecture

> 准备期设计稿，尚未实现。

## 组件 / Components

| 层 | 组件 | 职责 |
|---|---|---|
| 前端 | Web App (`app/`) | 商家注册/上架/撮合/查询；KYC 跳转 KYCPort |
| 后端 | API (`backend/`) | 订单、匹配、争议仲裁、链下加密库 |
| 合约 | Sidra Chain (`contracts/`) | RWA 凭证、托管、收费 |
| 数据 | 链上 + 链下 | 链上仅哈希/凭证/交易；PII 不上链 |

## 资金流 / Value Flow

```
Buyer ──(SDA/项目代币/法币，待官方确认)──> Smart Contract (Escrow)
                                              │
                                   条件满足自动放款
                                              ▼
                                           Seller
```
**平台不持有、不经手货款。** 平台收入仅为明码标价的技术/增值服务费。

## 安全边界 / Security Boundaries

- 收费固定、不随占款金额×时间增长
- PII 不上链，链下加密按法域驻留
- 合约需第三方审计后方可生产使用
