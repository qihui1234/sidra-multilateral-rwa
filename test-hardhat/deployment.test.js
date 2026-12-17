/**
 * Hardhat smoke tests — exercise the same UUPS-proxy deployment path the
 * deploy script uses, via ethers v6. These complement the comprehensive
 * Foundry suite by proving the Hardhat/Node toolchain is actually usable.
 */
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("UUPS proxy deployment (Hardhat / ethers v6)", function () {
  let deployer, buyer, treasury;

  beforeEach(async function () {
    [deployer, buyer, treasury] = await ethers.getSigners();
  });

  async function deployProxy(implFactoryName, initArgs = []) {
    const Impl = await ethers.getContractFactory(implFactoryName);
    const impl = await Impl.deploy(...initArgs);
    await impl.waitForDeployment();

    const Proxy = await ethers.getContractFactory("ERC1967Proxy");
    const initData = impl.interface.encodeFunctionData("initialize", initArgs);
    const proxy = await Proxy.deploy(await impl.getAddress(), initData);
    await proxy.waitForDeployment();
    return { impl, proxy };
  }

  it("MizanEscrow proxy initializes admin and passes through funds", async function () {
    const { impl, proxy } = await deployProxy("MizanEscrowExample");
    const escrow = await ethers.getContractAt("MizanEscrowExample", await proxy.getAddress());

    expect(await escrow.hasRole(ethers.ZeroHash, await deployer.getAddress())).to.equal(true);

    // Implementation itself must be locked against initialization.
    await expect(impl.initialize()).to.be.revertedWithCustomError(impl, "InvalidInitialization");

    const amount = ethers.parseEther("1");
    await escrow.connect(buyer).createDeal(await deployer.getAddress(), { value: amount });
    expect(await ethers.provider.getBalance(await proxy.getAddress())).to.equal(amount);

    await escrow.connect(buyer).release(1);
    expect(await ethers.provider.getBalance(await proxy.getAddress())).to.equal(0);
  });

  it("MizanFee proxy reserves fee, then settles to treasury after delivery", async function () {
    const treasuryAddr = await treasury.getAddress();
    const { proxy } = await deployProxy("MizanFeeExample", [treasuryAddr]);
    const fee = await ethers.getContractAt("MizanFeeExample", await proxy.getAddress());

    expect(await fee.treasury()).to.equal(treasuryAddr);
    const f = await fee.flatFee(0); // InspectionOnChain
    const before = await ethers.provider.getBalance(treasuryAddr);

    // pay() RESERVES the fee in-contract; it is not paid out before delivery.
    await fee.connect(buyer).pay(0, { value: f });
    expect(await ethers.provider.getBalance(await proxy.getAddress())).to.equal(f);
    expect(await ethers.provider.getBalance(treasuryAddr)).to.equal(before);

    // Named delivery confirmer (deployer) marks delivery with an evidence hash,
    // then the 48h dispute window must elapse before settlement.
    const evidence = ethers.keccak256(ethers.toUtf8Bytes("report-1"));
    await fee.connect(deployer).markDelivered(1, evidence);
    await ethers.provider.send("evm_increaseTime", [48 * 60 * 60 + 1]);
    await ethers.provider.send("evm_mine", []);

    await fee.connect(deployer).settleServiceFee(1);
    expect(await ethers.provider.getBalance(treasuryAddr)).to.equal(before + f);
    expect(await ethers.provider.getBalance(await proxy.getAddress())).to.equal(0n);
  });

  it("MizanRWA proxy mints and syncs batchOwner on standard transfer", async function () {
    const { proxy } = await deployProxy("MizanRWAExample");
    const rwa = await ethers.getContractAt("MizanRWAExample", await proxy.getAddress());

    await rwa.mintBatch(ethers.keccak256(ethers.toUtf8Bytes("report-1")));
    expect(await rwa.ownerOfBatch(1)).to.equal(await deployer.getAddress());

    await rwa["transferFrom(address,address,uint256)"](
      await deployer.getAddress(),
      await buyer.getAddress(),
      1
    );
    expect(await rwa.ownerOfBatch(1)).to.equal(await buyer.getAddress());
    expect(await rwa.ownerOf(1)).to.equal(await buyer.getAddress());
  });
});
