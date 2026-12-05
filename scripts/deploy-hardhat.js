/**
 * Hardhat 部署脚本（备选，兼容 JS/TS 工程）
 * 运行：npx hardhat run scripts/deploy-hardhat.js --network sidra_testnet
 */

const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  // 从环境变量读取 treasury 地址
  const treasury = process.env.TREASURY_ADDRESS;
  if (!treasury || !hre.ethers.utils.isAddress(treasury)) {
    throw new Error("TREASURY_ADDRESS env var required (valid address)");
  }

  console.log("Deploying to network:", hre.network.name);
  console.log("Treasury:", treasury);

  // 1) RWA 证书合约
  const MizanRWA = await hre.ethers.getContractFactory("MizanRWAExample");
  const rwa = await MizanRWA.deploy();
  await rwa.deployed();
  console.log("MizanRWA deployed to:", rwa.address);

  // 2) Escrow 托管合约
  const MizanEscrow = await hre.ethers.getContractFactory("MizanEscrowExample");
  const escrow = await MizanEscrow.deploy();
  await escrow.deployed();
  console.log("MizanEscrow deployed to:", escrow.address);

  // 3) 服务费合约
  const MizanFee = await hre.ethers.getContractFactory("MizanFeeExample");
  const fee = await MizanFee.deploy(treasury);
  await fee.deployed();
  console.log("MizanFee deployed to:", fee.address);

  // 写入部署记录
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) fs.mkdirSync(deploymentsDir, { recursive: true });

  const record = {
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId,
    rwa: rwa.address,
    escrow: escrow.address,
    fee: fee.address,
    treasury,
    deployer: (await hre.ethers.getSigners())[0].address,
    timestamp: Math.floor(Date.now() / 1000),
  };

  fs.writeFileSync(
    path.join(deploymentsDir, "latest.json"),
    JSON.stringify(record, null, 2)
  );
  console.log("Deployment record written to deployments/latest.json");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
