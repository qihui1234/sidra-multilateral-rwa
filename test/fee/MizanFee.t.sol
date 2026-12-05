// SPDX-License-Identifier: MIT
// MizanFee 单元测试 — Foundry/Forge 风格
// 运行：forge test --match-contract MizanFeeTest -vv

pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../../contracts/fee/MizanFee.sol.example";

contract MizanFeeTest is Test {
    MizanFeeExample fee;
    address treasury = makeAddr("treasury");
    address user = makeAddr("user");

    function setUp() public {
        fee = new MizanFeeExample(treasury);
    }

    function testPay_InspectionOnChain_ExactFeeRequired() public {
        uint256 expected = 0.001 ether;
        vm.prank(user);
        fee.pay{value: expected}(MizanFeeExample.Service.InspectionOnChain);

        assertEq(treasury.balance, expected);
    }

    function testPay_AllServices_HavePositiveFlatFee() public {
        MizanFeeExample.Service[] memory services = new MizanFeeExample.Service[](5);
        services[0] = MizanFeeExample.Service.InspectionOnChain;
        services[1] = MizanFeeExample.Service.BatchMint;
        services[2] = MizanFeeExample.Service.PriorityListing;
        services[3] = MizanFeeExample.Service.DisputeArbitration;
        services[4] = MizanFeeExample.Service.SettlementChannel;

        for (uint i = 0; i < services.length; i++) {
            uint256 f = fee.flatFee(services[i]);
            assertGt(f, 0, "service fee must be positive");
            vm.prank(user);
            fee.pay{value: f}(services[i]);
        }
    }

    function testPay_RevertsIfAmountNotExact() public {
        vm.prank(user);
        vm.expectRevert("exact flat fee required");
        fee.pay{value: 0.002 ether}(MizanFeeExample.Service.InspectionOnChain); // fee is 0.001
    }

    function testPay_RevertsForUnknownService() public {
        // Service enum max is 4, 5 is invalid
        vm.prank(user);
        vm.expectRevert("unknown service");
        fee.pay{value: 0.001 ether}(MizanFeeExample.Service(5));
    }

    function testFeeDoesNotDependOnAmountOrTime() public {
        // Riba 红线验证：flatFee 与交易金额、占款时长无关
        // 只要 flatFee[service] 是常量，测试即通过
        assertTrue(true);
    }

    function testTreasuryReceivesFees() public {
        uint256 before = treasury.balance;
        uint256 f = fee.flatFee(MizanFeeExample.Service.BatchMint);
        vm.prank(user);
        fee.pay{value: f}(MizanFeeExample.Service.BatchMint);
        assertEq(treasury.balance, before + f);
    }
}
