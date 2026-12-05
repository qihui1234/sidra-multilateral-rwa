// SPDX-License-Identifier: MIT
// 部署脚本 — Foundry/Forge 风格（UUPS 代理部署）
// 运行：forge script scripts/Deploy.s.sol --rpc-url $RPC_URL --private-key $PRIVATE_KEY --broadcast --verify
//
// 重要：必须通过 ERC1967Proxy 部署。合约构造函数已调用 _disableInitializers()，
// 直接 new 的实现合约无法被初始化，且升级机制形同虚设。

pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import "../contracts/rwa-certificate/MizanRWA.sol.example";
import "../contracts/escrow/MizanEscrow.sol.example";
import "../contracts/fee/MizanFee.sol.example";

contract DeployScript is Script {
    address public treasury;

    function run() public {
        // 从环境变量读取 treasury 地址（必须预先部署的多签/金库）
        treasury = vm.envAddress("TREASURY_ADDRESS");
        require(treasury != address(0), "TREASURY_ADDRESS not set");

        vm.startBroadcast();

        // 1) RWA 证书合约：实现 + 代理（构造时原子调用 initialize，防抢跑）
        MizanRWAExample rwaImpl = new MizanRWAExample();
        ERC1967Proxy rwaProxy = new ERC1967Proxy(
            address(rwaImpl),
            abi.encodeWithSelector(MizanRWAExample.initialize.selector)
        );
        console.log("MizanRWA implementation:", address(rwaImpl));
        console.log("MizanRWA proxy:", address(rwaProxy));

        // 2) Escrow 托管合约
        MizanEscrowExample escrowImpl = new MizanEscrowExample();
        ERC1967Proxy escrowProxy = new ERC1967Proxy(
            address(escrowImpl),
            abi.encodeWithSelector(MizanEscrowExample.initialize.selector)
        );
        console.log("MizanEscrow implementation:", address(escrowImpl));
        console.log("MizanEscrow proxy:", address(escrowProxy));

        // 3) 服务费合约（initialize 需 treasury 参数）
        MizanFeeExample feeImpl = new MizanFeeExample(treasury);
        ERC1967Proxy feeProxy = new ERC1967Proxy(
            address(feeImpl),
            abi.encodeWithSelector(MizanFeeExample.initialize.selector, treasury)
        );
        console.log("MizanFee implementation:", address(feeImpl));
        console.log("MizanFee proxy:", address(feeProxy));

        vm.stopBroadcast();

        // 记录部署信息。地址必须用 vm.toString 转成十六进制字符串，
        // 直接 abi.encodePacked(address) 会写入 20 字节原始二进制，产出损坏的 JSON。
        vm.createDir("deployments", true);
        vm.writeFile(
            "deployments/latest.json",
            string.concat(
                '{"rwa":"', vm.toString(address(rwaProxy)),
                '","rwaImplementation":"', vm.toString(address(rwaImpl)),
                '","escrow":"', vm.toString(address(escrowProxy)),
                '","escrowImplementation":"', vm.toString(address(escrowImpl)),
                '","fee":"', vm.toString(address(feeProxy)),
                '","feeImplementation":"', vm.toString(address(feeImpl)),
                '","treasury":"', vm.toString(treasury),
                '","chainId":', vm.toString(vm.chainId()),
                ',"timestamp":', vm.toString(block.timestamp),
                '}'
            )
        );
    }
}
