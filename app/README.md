# App / 前端

> PWA 前端：链上结算与信任验证数字基础设施的操作界面。KYC 跳转 KYCPort（只认 kycport.com）。
> 定位：平台不售货、不持有库存、不安排物流；界面只呈现结算托管、链上服务付费、结算款释放与存证记录查询。

## 品牌标识
- 左上角品牌图：`assets/brand-mizan.png`（MIZAN 天平 + 世界地图 + 商品元素 + 完整文字，透明背景，600×400 / 387KB），是页面唯一的品牌标识，header 不再有重复的 HTML 标题。
- 源文件 `SidraStart-视觉素材/Create_a_version_of_this_exact_2026-12-04T12-00-50.png`。原图为半透明金字压在地图光点上、缩小后发糊：先抠图去棋盘格，再用高对比字体重绘 MIZAN 大字与"天平通证 · TOWARD FAIR TRADE"小字（带描边），保证缩略后主标识清晰。
- 小字在手机端 64px 高度下仍偏小，属物理限制；图本身保持完整，未删字。

## APP 骨架（栏目结构）

采用原生 HTML/CSS/JS + hash 路由，不依赖框架。左侧栏目即 APP 的分支框架，
已实现的填进对应栏目，未实现的用占位卡片标注"待接入/规划中"，后续逐栏目填充，无需重构。

| 栏目 | 路由 | 状态 | 内容 |
|---|---|---|---|
| 总览 | `#/overview` | 可用 | 项目定位、统计卡片、快速入口 |
| 结算托管 | `#/settlement` | 可用 | 链上配置、创建托管、服务付费、释放、结算记录 |
| 信任存证 | `#/attestation` | 待接入 | mintBatch / getBatch 界面占位 |
| 争议与仲裁 | `#/dispute` | 待接入 | dispute / arbitrate / timeoutRefund 界面占位 |
| MIZAN 代币 | `#/token` | 规划中 | 效用代币定位占位（不承诺回报/升值） |
| 网络与节点 | `#/network` | 规划中 | 网络切换、区块浏览器、区域代表占位 |
| 设置 | `#/settings` | 规划中 | API 基址、语言、版本信息占位 |

窄屏下侧边栏自动变为顶部横向栏目条，可左右滑动切换。

## 功能模块
- 连接钱包：EIP-6963 钱包发现列表，点"连接钱包"弹出选择框。TP 钱包（TokenPocket）与小狐狸（MetaMask）优先列出并标注"Sidra 常用"；未检测到钱包时给出官方安装引导（tokenpocket.pro / metamask.io）。两者均为 EVM 钱包，可直连 Sidra Chain；比特币主网钱包不支持。
- 创建结算托管（Escrow.createDeal，锁定结算价值）
- 链上服务付费（Fee.pay，固定明码标价）
- 释放结算款（Escrow.release）
- 结算记录查询（链下索引，权威状态以链上为准）

## 口径
平台不持有货款、不持有库存、不安排物流、不开展线下业务；底层商业义务由参与方自行履行。标语："开放接入、公平结算 / Open access, fair settlement"。
