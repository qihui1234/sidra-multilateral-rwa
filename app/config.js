// MIZAN 前端配置：后端地址 + 合约 ABI（human-readable，ethers v6 直接可用）
// 合约地址由后端 /api/config 拉取，也可在页面手动填写。
// 定位：链上结算与信任验证基础设施；平台不持有货款、不持有库存、不安排物流。
// 服务费对价在交付确认前由合约条件托管（≠ 货款托管），交付后放行，未交付原路退回。

window.MIZAN_CONFIG = {
  // 后端 API：默认同源（页面与 API 由同一服务托管时用相对路径，手机/局域网访问均可用）。
  // 若前端单独托管，可在地址栏加 ?api=http://<后端地址>:4000 覆盖，无需改代码。
  apiBase: "",

  // 目标网络：Sidra Chain 主网。参数于 2026-12-12 查证于 ChainList / chainid.network /
  // SidraChain-Node 官方 GitHub；官方目前没有公开测试网，不要使用仓库里 example.com 占位参数。
  network: {
    name: "Sidra Chain",
    chainId: 97453,
    chainIdHex: "0x17cad",
    rpcUrl: "https://node.sidrachain.com",
    currencyName: "Sidra Digital Asset",
    currencySymbol: "SDA",
    decimals: 18,
    explorer: "https://ledger.sidrachain.com",
  },

  escrowAbi: [
    "function createDeal(address _seller) payable returns (uint256 dealId)",
    "function release(uint256 _dealId)",
    "function dispute(uint256 _dealId)",
    "function arbitrate(uint256 _dealId, bool _buyerWins)",
    "function timeoutRefund(uint256 _dealId)",
    "function getDeal(uint256 _dealId) view returns (tuple(address buyer, address seller, uint256 amount, bool released, bool disputed, bool refunded, uint256 createdAt, uint256 timeoutAt, bool exists))",
    "function nextDealId() view returns (uint256)",
    "function defaultTimeout() view returns (uint256)",
    "function hasRole(bytes32 role, address account) view returns (bool)",
    "function ARBITRATOR_ROLE() view returns (bytes32)",
    "event DealCreated(uint256 indexed dealId, address indexed buyer, address indexed seller, uint256 amount, uint256 timeoutAt)",
    "event DealReleased(uint256 indexed dealId, address indexed seller, uint256 amount)",
    "event DealRefunded(uint256 indexed dealId, address indexed buyer, uint256 amount)",
    "event DealDisputed(uint256 indexed dealId, address indexed initiator)",
  ],

  feeAbi: [
    "function pay(uint8 _service) payable returns (uint256)",
    "function payForService(uint8 _service, bytes32 _serviceRef, uint256 _deliveryDeadline) payable returns (uint256)",
    "function flatFee(uint8 _service) view returns (uint256)",
    "function treasury() view returns (address)",
    "function defaultDeliveryDeadline() view returns (uint256)",
    "function getReceipt(uint256 _receiptId) view returns (address payer, uint8 service, uint256 amount, bytes32 serviceRef, bytes32 evidenceHash, bytes32 reasonHash, uint256 createdAt, uint256 deliveryDeadline, uint256 deliveredAt, uint8 state)",
    "function refundIfUndelivered(uint256 _receiptId)",
    "function nextReceiptId() view returns (uint256)",
    "event FeePaid(address indexed payer, uint8 service, uint256 amount)",
    "event ServiceFeeReserved(uint256 indexed receiptId, address indexed payer, uint8 service, uint256 amount, bytes32 serviceRef, uint256 deliveryDeadline)",
    "event ServiceDelivered(uint256 indexed receiptId, address indexed confirmer, bytes32 evidenceHash, uint256 deliveredAt)",
    "event ServiceFeeSettled(uint256 indexed receiptId, address indexed treasury, uint256 amount)",
    "event ServiceFeeRefunded(uint256 indexed receiptId, address indexed payer, uint256 amount)",
  ],

  rwaAbi: [
    "function mintBatch(bytes32 _inspectionHash) returns (uint256 batchId)",
    "function getBatch(uint256 _batchId) view returns (tuple(bytes32 inspectionHash, address producer, uint256 createdAt, bool exists))",
    "function ownerOfBatch(uint256 _batchId) view returns (address)",
    "function nextBatchId() view returns (uint256)",
    "function hasRole(bytes32 role, address account) view returns (bool)",
    "function MINTER_ROLE() view returns (bytes32)",
    "event BatchMinted(uint256 indexed batchId, address indexed producer, bytes32 inspectionHash)",
  ],

  // Fee 服务枚举，与合约 Service 顺序一致
  // 措辞改为"信任存证/数字服务"，不出现实物、库存、物流
  services: [
    { id: 0, label: "验证结果上链存证", fee: "0.001" },
    { id: 1, label: "批次凭证铸造（数字存证）", fee: "0.001" },
    { id: 2, label: "优先展示（数字服务）", fee: "0.002" },
    { id: 3, label: "争议裁决记录", fee: "0.003" },
    { id: 4, label: "结算通道技术服务", fee: "0.001" },
  ],
};
