/**
 * Hardhat 配置 — 兼容 Foundry 项目结构
 * 运行：npx hardhat test
 * 需先安装依赖：npm ci（含 @openzeppelin/contracts 与 contracts-upgradeable）
 *
 * 合约唯一源码在 contracts/**\/*.sol.example；加载本配置时会自动镜像为
 * hardhat-contracts/**\/*.sol 供 Hardhat 编译（见 scripts/prepare-hardhat.js）。
 */

require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

// Mirror .sol.example sources into .sol for Hardhat, every time config loads.
require("./scripts/prepare-hardhat.js").prepare();

const PRIVATE_KEY = process.env.PRIVATE_KEY || "";
const RPC_URL = process.env.RPC_URL || "";
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY || "";

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      viaIR: true,
    },
  },
  paths: {
    // Generated at config load by scripts/prepare-hardhat.js from contracts/**/*.sol.example
    sources: "./hardhat-contracts",
    tests: "./test-hardhat",
    cache: "./cache_hardhat",
    artifacts: "./artifacts",
  },
  networks: {
    hardhat: {
      chainId: 31337,
    },
    sidra_testnet: {
      url: RPC_URL || "https://rpc.sidra-testnet.example.com",
      chainId: 12345, // 替换为实际 chainId
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
    },
    sidra_mainnet: {
      url: process.env.MAINNET_RPC_URL || "",
      chainId: 12346, // 替换为实际 chainId
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
    },
  },
  etherscan: {
    apiKey: {
      sidra_testnet: ETHERSCAN_API_KEY,
      sidra_mainnet: ETHERSCAN_API_KEY,
    },
    customChains: [
      {
        network: "sidra_testnet",
        chainId: 12345,
        urls: {
          apiURL: "https://explorer.sidra-testnet.example.com/api",
          browserURL: "https://explorer.sidra-testnet.example.com",
        },
      },
    ],
  },
  gasReporter: {
    enabled: process.env.REPORT_GAS === "true",
    currency: "USD",
  },
  typechain: {
    outDir: "./typechain-types",
    target: "ethers-v6",
  },
};
