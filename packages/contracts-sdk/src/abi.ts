// Human-readable ABI。
// - ethers v6 可直接把 string[] 传给 new Contract(addr, abi)
// - viem 用 parseAbi(escrowAbi) 转成强类型 ABI
// 注意：合约里 Service 是 enum，ABI 里以 uint8 出现。

export const escrowAbi = [
  "function createDeal(address _seller) payable returns (uint256 dealId)",
  "function release(uint256 _dealId)",
  "function dispute(uint256 _dealId)",
  "function arbitrate(uint256 _dealId, bool _buyerWins)",
  "function timeoutRefund(uint256 _dealId)",
  "function getDeal(uint256 _dealId) view returns (tuple(address buyer, address seller, uint256 amount, bool released, bool disputed, bool refunded, uint256 createdAt, uint256 timeoutAt, bool exists))",
  "function nextDealId() view returns (uint256)",
  "function defaultTimeout() view returns (uint256)",
  "function pause()",
  "function unpause()",
  "function setArbitrator(address _arbitrator, bool _enabled)",
  "function updateDefaultTimeout(uint256 _newTimeout)",
  "event DealCreated(uint256 indexed dealId, address indexed buyer, address indexed seller, uint256 amount, uint256 timeoutAt)",
  "event DealReleased(uint256 indexed dealId, address indexed seller, uint256 amount)",
  "event DealDisputed(uint256 indexed dealId, address indexed initiator)",
  "event DealArbitrated(uint256 indexed dealId, address indexed arbitrator, bool buyerWins)",
  "event DealRefunded(uint256 indexed dealId, address indexed buyer, uint256 amount)",
] as const;

export const feeAbi = [
  "function pay(uint8 _service) payable",
  "function flatFee(uint8 _service) view returns (uint256)",
  "function treasury() view returns (address)",
  "function scheduleFeeChange(uint8 _service, uint256 _newFee)",
  "function executeFeeChange(uint8 _service)",
  "function cancelFeeChange(uint8 _service)",
  "function getPendingFeeChange(uint8 _service) view returns (uint256 newFee, uint256 executionTime, bool exists)",
  "event FeePaid(address indexed payer, uint8 service, uint256 amount)",
  "event FeeScheduled(uint8 indexed service, uint256 newFee, uint256 executionTime)",
  "event FeeExecuted(uint8 indexed service, uint256 newFee)",
] as const;

export const rwaAbi = [
  "function mintBatch(bytes32 _inspectionHash) returns (uint256 batchId)",
  "function transferBatch(uint256 _batchId, address _to)",
  "function burnBatch(uint256 _batchId)",
  "function getBatch(uint256 _batchId) view returns (tuple(bytes32 inspectionHash, address producer, uint256 createdAt, bool exists))",
  "function ownerOfBatch(uint256 _batchId) view returns (address)",
  "function nextBatchId() view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "event BatchMinted(uint256 indexed batchId, address indexed producer, bytes32 inspectionHash)",
  "event BatchTransferred(uint256 indexed batchId, address indexed from, address indexed to)",
  "event BatchBurned(uint256 indexed batchId, address indexed burner)",
] as const;

export type EscrowAbi = typeof escrowAbi;
export type FeeAbi = typeof feeAbi;
export type RwaAbi = typeof rwaAbi;
