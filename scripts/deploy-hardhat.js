/**
 * Hardhat 部署脚本（UUPS 代理）
 * 运行：npx hardhat run scripts/deploy-hardhat.js --network sidra_testnet
 *
 * 依赖前置（当前 Hardhat 链路尚未就绪，见缺陷清单 #6）：
 *   - 合约源码为 .sol.example 后缀，Hardhat 默认不编译，需先改为 .sol
 *   - 需安装 @openzeppelin/contracts 与 @openzeppelin/contracts-upgradeable v5.0.2
 *   - 使用 ethers v6 API
 *
 * 重要：必须通过 ERC1967Proxy 部署。合约构造函数已 _disableInitializers()，
 * 直接 deploy() 的实现合约无法初始化，升级机制也会失效。
 */

const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

// ethers v6: isAddress 位于 ethers 顶层，不再是 ethers.utils
const { isAddress } = hre.ethers;

async function deployProxy(implementation, initData, label) {
  const Proxy = await hre.ethers.getContractFactory("ERC1967Proxy");
  const proxy = await Proxy.deploy(await implementation.getAddress(), initData);
  await proxy.waitForDeployment();
  const proxyAddress = await proxy.getAddress();
  console.log(`${label} proxy deployed to:`, proxyAddress);
  return { proxy, proxyAddress };
}

async function main() {
  const treasury = process.env.TREASURY_ADDRESS;
  if (!treasury || !isAddress(treasury)) {
    throw new Error("TREASURY_ADDRESS env var required (valid address)");
  }

  const network = await hre.ethers.provider.getNetwork();
  console.log("Deploying to network:", hre.network.name, "chainId:", network.chainId);
  console.log("Treasury:", treasury);
  const [deployer] = await hre.ethers.getSigners();
  const deployerAddress = await deployer.getAddress();

  // 1) RWA 证书合约：实现 + 代理（构造时原子调用 initialize，防抢跑）
  const rwaImpl = await (await hre.ethers.getContractFactory("MizanRWAExample")).deploy();
  await rwaImpl.waitForDeployment();
  const rwa = await deployProxy(
    rwaImpl,
    rwaImpl.interface.encodeFunctionData("initialize", []),
    "MizanRWA"
  );

  // 2) Escrow 托管合约
  const escrowImpl = await (await hre.ethers.getContractFactory("MizanEscrowExample")).deploy();
  await escrowImpl.waitForDeployment();
  const escrow = await deployProxy(
    escrowImpl,
    escrowImpl.interface.encodeFunctionData("initialize", []),
    "MizanEscrow"
  );

  // 3) 服务费合约（initialize 需 treasury 参数）
  const feeImpl = await (await hre.ethers.getContractFactory("MizanFeeExample")).deploy(treasury);
  await feeImpl.waitForDeployment();
  const fee = await deployProxy(
    feeImpl,
    feeImpl.interface.encodeFunctionData("initialize", [treasury]),
    "MizanFee"
  );

  // 写入部署记录（地址即代理地址；同时保留实现地址便于验证）
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(deploymentsDir, { recursive: true });

  const record = {
    network: hre.network.name,
    chainId: Number(network.chainId),
    rwa: rwa.proxyAddress,
    rwaImplementation: await rwaImpl.getAddress(),
    escrow: escrow.proxyAddress,
    escrowImplementation: await escrowImpl.getAddress(),
    fee: fee.proxyAddress,
    feeImplementation: await feeImpl.getAddress(),
    treasury,
    deployer: deployerAddress,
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
