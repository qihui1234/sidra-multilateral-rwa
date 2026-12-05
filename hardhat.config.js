/**
 * Hardhat 配置 — 兼容 Foundry 项目结构
 * 运行：npx hardhat test
 * 需先安装依赖：npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox @openzeppelin/contracts
 */

require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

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
    sources: "./contracts",
    tests: "./test",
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
