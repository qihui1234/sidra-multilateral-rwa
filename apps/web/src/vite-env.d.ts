/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RPC_URL?: string;
  readonly VITE_CHAIN_ID?: string;
  readonly VITE_ESCROW_ADDRESS?: string;
  readonly VITE_FEE_ADDRESS?: string;
  readonly VITE_RWA_ADDRESS?: string;
  readonly VITE_API_BASE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
