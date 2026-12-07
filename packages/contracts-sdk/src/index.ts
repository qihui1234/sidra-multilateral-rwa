// @mizan/contracts-sdk —— 前端 / 后端 / 索引器共用的唯一真相源
export * from "./abi";
export * from "./deployments";

// Fee 服务枚举，与合约 Service 顺序严格一致
export const SERVICES = [
  { id: 0, key: "InspectionOnChain", label: "检测上链", feeEth: "0.001" },
  { id: 1, key: "BatchMint", label: "批次凭证铸造", feeEth: "0.001" },
  { id: 2, key: "PriorityListing", label: "优先展示", feeEth: "0.002" },
  { id: 3, key: "DisputeArbitration", label: "纠纷仲裁", feeEth: "0.003" },
  { id: 4, key: "SettlementChannel", label: "结算通道技术服务", feeEth: "0.001" },
] as const;

export type ServiceItem = (typeof SERVICES)[number];

export const ServiceEnum = {
  InspectionOnChain: 0,
  BatchMint: 1,
  PriorityListing: 2,
  DisputeArbitration: 3,
  SettlementChannel: 4,
} as const;

export type ServiceId = (typeof ServiceEnum)[keyof typeof ServiceEnum];
