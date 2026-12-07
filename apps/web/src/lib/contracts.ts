import { parseAbi } from 'viem';
import { SERVICES } from '@mizan/contracts-sdk';

export { SERVICES };

// 仅解析 UI 实际用到的函数与事件。
export const escrowAbi = parseAbi([
  'function createDeal(address _seller) payable returns (uint256 dealId)',
  'function release(uint256 _dealId)',
  'function dispute(uint256 _dealId)',
  'event DealCreated(uint256 indexed dealId, address indexed buyer, address indexed seller, uint256 amount, uint256 timeoutAt)',
]);

export const feeAbi = parseAbi([
  'function pay(uint8 _service) payable',
  'function flatFee(uint8 _service) view returns (uint256)',
  'event FeePaid(address indexed payer, uint8 service, uint256 amount)',
]);

export const addresses = {
  escrow: import.meta.env.VITE_ESCROW_ADDRESS ?? '',
  fee: import.meta.env.VITE_FEE_ADDRESS ?? '',
  rwa: import.meta.env.VITE_RWA_ADDRESS ?? '',
};

const api = import.meta.env.VITE_API_BASE ?? 'http://localhost:4000';
export const apiBase = api.endsWith('/') ? api.slice(0, -1) : api;
export const nativeSymbol = import.meta.env.VITE_NATIVE_SYMBOL ?? 'ETH';
