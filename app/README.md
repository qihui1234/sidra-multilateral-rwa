# App / 前端

> PWA 前端：链上结算与信任验证数字基础设施的操作界面。KYC 跳转 KYCPort（只认 kycport.com）。
> 定位：平台不售货、不持有库存、不安排物流；界面只呈现结算托管、链上服务付费、结算款释放与存证记录查询。

## 功能模块
- 连接钱包：EIP-6963 钱包发现列表，点"连接钱包"弹出选择框。TP 钱包（TokenPocket）与小狐狸（MetaMask）优先列出并标注"Sidra 常用"；未检测到钱包时给出官方安装引导（tokenpocket.pro / metamask.io）。两者均为 EVM 钱包，可直连 Sidra Chain；比特币主网钱包不支持。
- 创建结算托管（Escrow.createDeal，锁定结算价值）
- 链上服务付费（Fee.pay，固定明码标价）
- 释放结算款（Escrow.release）
- 结算记录查询（链下索引，权威状态以链上为准）

## 口径
平台不持有货款、不持有库存、不安排物流、不开展线下业务；底层商业义务由参与方自行履行。标语："开放接入、公平结算 / Open access, fair settlement"。
