import { createConfig, http } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { defineChain } from 'viem';

const chainId = Number(import.meta.env.VITE_CHAIN_ID ?? 31337);
const rpcUrl = import.meta.env.VITE_RPC_URL ?? 'http://127.0.0.1:8545';
const symbol = import.meta.env.VITE_NATIVE_SYMBOL ?? (chainId === 31337 ? 'ETH' : 'SDA');

export const mizanChain = defineChain({
  id: chainId,
  name: chainId === 31337 ? 'Hardhat Local' : 'Sidra ' + chainId,
  nativeCurrency: { name: symbol, symbol, decimals: 18 },
  rpcUrls: { default: { http: [rpcUrl] } },
});

export const wagmiConfig = createConfig({
  chains: [mizanChain],
  connectors: [injected()],
  transports: { [mizanChain.id]: http(rpcUrl) },
});
