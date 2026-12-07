/**
 * 本地端到端冒烟测试（Hardhat 内置网络，in-process，无需外部节点）
 * 验证 App 真实会走的整条链路：
 *   ① 下单 createDeal（买家把货款锁进托管）
 *   ② 支付服务费 Fee.pay（定额，不随金额/时间增长）
 *   ③ 确认收货 release（放款给卖家）
 *
 * 运行：npx hardhat run scripts/e2e-local.js
 *
 * 注意：内置网络是临时的，脚本结束链即销毁、地址不可复用；
 * 正式浏览器联调请部署到测试网，或跑持久化的 `npx hardhat node`。
 */

const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

const { ethers } = hre;

// 部署「实现 + ERC1967Proxy」并通过 initialize 初始化（与 deploy-hardhat.js 一致）
async function deployProxy(factory, initArgs, label) {
  const impl = await factory.deploy();
  await impl.waitForDeployment();
  const Proxy = await ethers.getContractFactory("ERC1967Proxy");
  const proxy = await Proxy.deploy(
    await impl.getAddress(),
    impl.interface.encodeFunctionData("initialize", initArgs ? initArgs : [])
  );
  await proxy.waitForDeployment();
  const proxyAddress = await proxy.getAddress();
  console.log(`[deploy] ${label} proxy @ ${proxyAddress} (impl ${await impl.getAddress()})`);
  return { address: proxyAddress };
}

async function main() {
  const [deployer, seller, buyer] = await ethers.getSigners();
  const treasury = deployer.address;

  console.log("accounts:");
  console.log("  deployer/treasury:", deployer.address);
  console.log("  seller:          ", seller.address);
  console.log("  buyer:           ", buyer.address);

  // --- 部署三个合约（UUPS 代理 + initialize）---
  const rwaFactory = await ethers.getContractFactory("MizanRWAExample");
  const rwa = await deployProxy(rwaFactory, null, "MizanRWA");

  const escrowFactory = await ethers.getContractFactory("MizanEscrowExample");
  const escrow = await deployProxy(escrowFactory, null, "MizanEscrow");

  // Fee 的实现构造函数与 initialize 都需要 treasury 参数
  const feeFactory = await ethers.getContractFactory("MizanFeeExample");
  const feeImpl = await feeFactory.deploy(treasury);
  await feeImpl.waitForDeployment();
  const Proxy = await ethers.getContractFactory("ERC1967Proxy");
  const feeProxy = await Proxy.deploy(
    await feeImpl.getAddress(),
    feeImpl.interface.encodeFunctionData("initialize", [treasury])
  );
  await feeProxy.waitForDeployment();
  const feeAddress = await feeProxy.getAddress();
  console.log(`[deploy] MizanFee proxy @ ${feeAddress} (impl ${await feeImpl.getAddress()})`);

  const escrowC = escrowFactory.attach(escrow.address);
  const feeC = feeFactory.attach(feeAddress);

  // --- ① 下单：买家用 0.01 ETH 把货款锁进托管 ---
  const amount = ethers.parseEther("0.01");
  const sellerBefore = await ethers.provider.getBalance(seller.address);

  const txCreate = await escrowC.connect(buyer).createDeal(seller.address, { value: amount });
  const rcCreate = await txCreate.wait();

  let dealId = null;
  for (const lg of rcCreate.logs) {
    try {
      const parsed = escrowC.interface.parseLog(lg);
      if (parsed && parsed.name === "DealCreated") dealId = parsed.args.dealId;
    } catch (_) {
      // 非本合约日志，忽略
    }
  }
  if (dealId === null) throw new Error("未解析到 DealCreated 事件");

  const deal1 = await escrowC.getDeal(dealId);
  console.log(
    `\n① 下单成功: Deal #${dealId.toString()} 锁定 ${ethers.formatEther(deal1.amount)} ETH, exists=${deal1.exists}`
  );
  if (!deal1.exists) throw new Error("下单后 deal.exists 应为 true");
  if (deal1.amount !== amount) throw new Error("托管金额与下单金额不一致");

  // --- ② 支付服务费：买家支付定额 0.001 ETH 到金库 ---
  const flatFee = await feeC.flatFee(0);
  const txFee = await feeC.connect(buyer).pay(0, { value: flatFee });
  await txFee.wait();
  const treasuryAfter = await ethers.provider.getBalance(treasury);
  console.log(`② 服务费已支付: ${ethers.formatEther(flatFee)} ETH (tx ${txFee.hash.slice(0, 10)}...)`);

  // --- ③ 确认收货放款：买家 release，卖家收到货款 ---
  const txRelease = await escrowC.connect(buyer).release(dealId);
  await txRelease.wait();

  const sellerAfter = await ethers.provider.getBalance(seller.address);
  const deal2 = await escrowC.getDeal(dealId);
  const received = sellerAfter - sellerBefore;
  console.log(`③ 放款成功: 卖家收到 ${ethers.formatEther(received)} ETH, released=${deal2.released}`);
  if (!deal2.released) throw new Error("放款后 released 应为 true");
  if (received !== amount) throw new Error("卖家到账金额与托管金额不符");

  // --- 落一份本地部署记录（仅本地参考，链已销毁，不覆盖 latest.json）---
  const record = {
    network: "hardhat-inprocess",
    chainId: Number((await ethers.provider.getNetwork()).chainId),
    note: "本地 in-process E2E，脚本结束后失效；正式联调请用测试网或 npx hardhat node",
    escrow: escrow.address,
    fee: feeAddress,
    rwa: rwa.address,
    treasury,
    deployer: deployer.address,
    timestamp: Math.floor(Date.now() / 1000),
  };
  const outDir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "e2e-local.json"), JSON.stringify(record, null, 2) + "\n");
  console.log("[deploy] 记录写入 deployments/e2e-local.json");

  console.log("\n=== E2E PASS：下单 → 支付 → 放款 全链路通过 ===");
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
