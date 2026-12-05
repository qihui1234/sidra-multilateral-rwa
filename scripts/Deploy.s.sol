// SPDX-License-Identifier: MIT
// 部署脚本 — Foundry/Forge 风格
// 运行：forge script scripts/Deploy.s.sol --rpc-url $RPC_URL --private-key $PRIVATE_KEY --broadcast --verify

pragma solidity ^0.8.20;

import "forge-std/Script.sol";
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

        // 1) RWA 证书合约
        MizanRWAExample rwa = new MizanRWAExample();
        console.log("MizanRWA deployed at:", address(rwa));

        // 2) Escrow 托管合约
        MizanEscrowExample escrow = new MizanEscrowExample();
        console.log("MizanEscrow deployed at:", address(escrow));

        // 3) 服务费合约（需 treasury）
        MizanFeeExample fee = new MizanFeeExample(treasury);
        console.log("MizanFee deployed at:", address(fee));

        // 记录部署信息供后续验证
        vm.writeFile(
            "deployments/latest.json",
            abi.encodePacked(
                '{"rwa":"', address(rwa), '","escrow":"', address(escrow),
                '","fee":"', address(fee), '","treasury":"', treasury,
                '","chainId":', vm.chainId(), ',"timestamp":', block.timestamp, '}'
            )
        );

        vm.stopBroadcast();
    }
}
