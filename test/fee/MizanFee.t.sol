// SPDX-License-Identifier: MIT
// MizanFee 单元测试 — Foundry/Forge 风格
// 运行：forge test --match-contract MizanFeeTest -vv

pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import "../../contracts/fee/MizanFee.sol.example";

// A treasury that rejects ETH, and one whose receive() writes storage (>2300 gas).
contract RejectTreasury {
    receive() external payable {
        revert("no eth");
    }
}

contract GasHungryTreasury {
    uint256 public deposits;
    receive() external payable {
        deposits += 1;
    }
}

contract MizanFeeTest is Test {
    // OpenZeppelin v5 uses custom errors instead of revert strings
    bytes4 constant AC_UNAUTHORIZED = 0xe2517d3f; // AccessControlUnauthorizedAccount(address,bytes32)
    bytes4 constant ENFORCED_PAUSE = 0xd93c0665; // EnforcedPause()
    bytes32 constant DEFAULT_ADMIN_ROLE = 0x00;
    bytes32 constant FEE_MANAGER_ROLE = keccak256("FEE_MANAGER_ROLE");

    event TimelockUpdated(address indexed oldTimelock, address indexed newTimelock);

    MizanFeeExample fee;
    address treasury = makeAddr("treasury");
    address user = makeAddr("user");
    address feeManager = makeAddr("feeManager");
    address admin = address(this);

    function setUp() public {
        vm.deal(user, 100 ether);
        fee = new MizanFeeExample(treasury);
        // Grant FEE_MANAGER_ROLE to feeManager
        bytes32 FEE_MANAGER_ROLE = keccak256("FEE_MANAGER_ROLE");
        vm.prank(admin);
        fee.grantRole(FEE_MANAGER_ROLE, feeManager);
    }

    // ===== Basic fee payment tests =====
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
        // An out-of-range enum panics during ABI decoding inside the contract,
        // so use a low-level call instead of expectRevert at cheatcode depth.
        vm.prank(user);
        (bool success, ) = address(fee).call{value: 0.001 ether}(
            abi.encodeWithSelector(MizanFeeExample.pay.selector, uint8(5))
        );
        assertFalse(success);
    }

    function testFeeDoesNotDependOnAmountOrTime() public {
        // Riba 红线：同一 service 的 flatFee 固定，不随任意 value / 时间变化。
        uint256 f = fee.flatFee(MizanFeeExample.Service.InspectionOnChain);

        // 传入不同 value 时只接受精确匹配，说明 fee 与金额无关。
        vm.prank(user);
        vm.expectRevert("exact flat fee required");
        fee.pay{value: f + 1}(MizanFeeExample.Service.InspectionOnChain);

        // 时间推进后 fee 不变。
        uint256 before = treasury.balance;
        vm.warp(block.timestamp + 365 days);
        assertEq(fee.flatFee(MizanFeeExample.Service.InspectionOnChain), f);
        vm.prank(user);
        fee.pay{value: f}(MizanFeeExample.Service.InspectionOnChain);
        assertEq(treasury.balance, before + f);
    }

    function testTreasuryReceivesFees() public {
        uint256 before = treasury.balance;
        uint256 f = fee.flatFee(MizanFeeExample.Service.BatchMint);
        vm.prank(user);
        fee.pay{value: f}(MizanFeeExample.Service.BatchMint);
        assertEq(treasury.balance, before + f);
    }

    // ===== Timelock governance tests =====
    function testScheduleFeeChange_OnlyFeeManager() public {
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, user, FEE_MANAGER_ROLE));
        fee.scheduleFeeChange(MizanFeeExample.Service.InspectionOnChain, 0.002 ether);
    }

    function testScheduleFeeChange_CreatesPendingChange() public {
        vm.prank(feeManager);
        fee.scheduleFeeChange(MizanFeeExample.Service.InspectionOnChain, 0.002 ether);

        (uint256 newFee, uint256 execTime, bool exists) = fee.getPendingFeeChange(MizanFeeExample.Service.InspectionOnChain);
        assertTrue(exists);
        assertEq(newFee, 0.002 ether);
        assertGt(execTime, block.timestamp);
    }

    function testScheduleFeeChange_RevertsIfAlreadyPending() public {
        vm.prank(feeManager);
        fee.scheduleFeeChange(MizanFeeExample.Service.InspectionOnChain, 0.002 ether);

        vm.prank(feeManager);
        vm.expectRevert("change already pending");
        fee.scheduleFeeChange(MizanFeeExample.Service.InspectionOnChain, 0.003 ether);
    }

    function testExecuteFeeChange_BeforeTimelock_Reverts() public {
        vm.prank(feeManager);
        fee.scheduleFeeChange(MizanFeeExample.Service.InspectionOnChain, 0.002 ether);

        vm.expectRevert("timelock not expired");
        fee.executeFeeChange(MizanFeeExample.Service.InspectionOnChain);
    }

    function testExecuteFeeChange_AfterTimelock_UpdatesFee() public {
        vm.prank(feeManager);
        fee.scheduleFeeChange(MizanFeeExample.Service.InspectionOnChain, 0.002 ether);

        // Fast-forward past timelock (48 hours + 1 second)
        vm.warp(block.timestamp + 48 hours + 1);

        fee.executeFeeChange(MizanFeeExample.Service.InspectionOnChain);

        assertEq(fee.flatFee(MizanFeeExample.Service.InspectionOnChain), 0.002 ether);
        (,, bool exists) = fee.getPendingFeeChange(MizanFeeExample.Service.InspectionOnChain);
        assertFalse(exists);
    }

    function testExecuteFeeChange_AnyoneCanExecuteAfterTimelock() public {
        vm.prank(feeManager);
        fee.scheduleFeeChange(MizanFeeExample.Service.InspectionOnChain, 0.002 ether);

        vm.warp(block.timestamp + 48 hours + 1);

        // Anyone can execute after timelock
        vm.prank(user);
        fee.executeFeeChange(MizanFeeExample.Service.InspectionOnChain);

        assertEq(fee.flatFee(MizanFeeExample.Service.InspectionOnChain), 0.002 ether);
    }

    function testCancelFeeChange_OnlyFeeManager() public {
        vm.prank(feeManager);
        fee.scheduleFeeChange(MizanFeeExample.Service.InspectionOnChain, 0.002 ether);

        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, user, FEE_MANAGER_ROLE));
        fee.cancelFeeChange(MizanFeeExample.Service.InspectionOnChain);
    }

    function testCancelFeeChange_RemovesPendingChange() public {
        vm.prank(feeManager);
        fee.scheduleFeeChange(MizanFeeExample.Service.InspectionOnChain, 0.002 ether);

        vm.prank(feeManager);
        fee.cancelFeeChange(MizanFeeExample.Service.InspectionOnChain);

        (,, bool exists) = fee.getPendingFeeChange(MizanFeeExample.Service.InspectionOnChain);
        assertFalse(exists);
        // Original fee unchanged
        assertEq(fee.flatFee(MizanFeeExample.Service.InspectionOnChain), 0.001 ether);
    }

    function testCancelFeeChange_RevertsIfNoPendingChange() public {
        vm.prank(feeManager);
        vm.expectRevert("no pending change");
        fee.cancelFeeChange(MizanFeeExample.Service.InspectionOnChain);
    }

    // ===== Treasury update tests =====
    function testUpdateTreasury_OnlyAdmin() public {
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, user, DEFAULT_ADMIN_ROLE));
        fee.updateTreasury(makeAddr("newTreasury"));
    }

    function testUpdateTreasury_UpdatesTreasury() public {
        address newTreasury = makeAddr("newTreasury");
        vm.prank(admin);
        fee.updateTreasury(newTreasury);
        assertEq(fee.treasury(), newTreasury);
    }

    // ===== Pause circuit breaker tests =====
    function testPause_OnlyAdmin() public {
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, user, DEFAULT_ADMIN_ROLE));
        fee.pause();
    }

    function testPause_BlocksPay() public {
        vm.prank(admin);
        fee.pause();

        vm.prank(user);
        vm.expectRevert(ENFORCED_PAUSE);
        fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
    }

    function testUnpause_ResumesPay() public {
        vm.prank(admin);
        fee.pause();
        vm.prank(admin);
        fee.unpause();

        vm.prank(user);
        fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        assertEq(treasury.balance, 0.001 ether);
    }

    function testPause_BlocksScheduleFeeChange() public {
        vm.prank(admin);
        fee.pause();

        vm.prank(feeManager);
        vm.expectRevert(ENFORCED_PAUSE);
        fee.scheduleFeeChange(MizanFeeExample.Service.InspectionOnChain, 0.002 ether);
    }

    // ===== UUPS upgrade authorization =====
    function testUpgradeAuth_OnlyAdmin() public {
        MizanFeeExample impl = new MizanFeeExample(treasury);
        MizanFeeExample newImpl = new MizanFeeExample(treasury);
        ERC1967Proxy proxy = new ERC1967Proxy(
            address(impl),
            abi.encodeWithSelector(MizanFeeExample.initialize.selector, treasury)
        );
        MizanFeeExample proxied = MizanFeeExample(address(proxy));

        // Non-admin cannot upgrade.
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, user, DEFAULT_ADMIN_ROLE));
        proxied.upgradeToAndCall(address(newImpl), "");

        // Admin can upgrade.
        vm.prank(admin);
        proxied.upgradeToAndCall(address(newImpl), "");
    }

    // ===== transfer -> call safety =====
    function testPay_ToGasHungryTreasury_Succeeds() public {
        GasHungryTreasury treasuryContract = new GasHungryTreasury();
        vm.prank(admin);
        fee.updateTreasury(address(treasuryContract));

        uint256 f = fee.flatFee(MizanFeeExample.Service.InspectionOnChain);
        vm.prank(user);
        fee.pay{value: f}(MizanFeeExample.Service.InspectionOnChain);

        assertEq(treasuryContract.deposits(), 1);
        assertEq(address(treasuryContract).balance, f);
    }

    function testPay_ToRejectingTreasury_RevertsAndKeepsFunds() public {
        RejectTreasury rejecter = new RejectTreasury();
        vm.prank(admin);
        fee.updateTreasury(address(rejecter));

        uint256 f = fee.flatFee(MizanFeeExample.Service.InspectionOnChain);
        uint256 userBalBefore = user.balance;
        vm.prank(user);
        vm.expectRevert("ETH transfer failed");
        fee.pay{value: f}(MizanFeeExample.Service.InspectionOnChain);

        // The whole call reverts: fee contract keeps nothing and the payer is refunded.
        assertEq(address(fee).balance, 0);
        assertEq(user.balance, userBalBefore);
    }

    // ===== initializer lock / proxy deployment =====
    function testImplementationCannotBeReinitialized() public {
        vm.expectRevert(abi.encodeWithSignature("InvalidInitialization()"));
        fee.initialize(treasury);
    }

    function testProxyDeployment_InitializeSetsAdmin() public {
        MizanFeeExample impl = new MizanFeeExample(treasury);
        ERC1967Proxy proxy = new ERC1967Proxy(
            address(impl),
            abi.encodeWithSelector(MizanFeeExample.initialize.selector, treasury)
        );
        MizanFeeExample proxied = MizanFeeExample(address(proxy));
        assertTrue(proxied.hasRole(DEFAULT_ADMIN_ROLE, admin));
        assertEq(proxied.treasury(), treasury);
    }

    // ===== timelock hygiene =====
    function testExecuteFeeChange_WhilePaused_Reverts() public {
        vm.prank(feeManager);
        fee.scheduleFeeChange(MizanFeeExample.Service.InspectionOnChain, 0.002 ether);
        vm.warp(block.timestamp + 48 hours + 1);

        vm.prank(admin);
        fee.pause();

        vm.expectRevert(ENFORCED_PAUSE);
        fee.executeFeeChange(MizanFeeExample.Service.InspectionOnChain);
    }

    function testSetTimelock_AdminCanSet_EmitsEvent() public {
        address newTimelock = makeAddr("timelock");
        vm.expectEmit(true, true, false, false);
        emit TimelockUpdated(address(0), newTimelock);

        vm.prank(admin);
        fee.setTimelock(newTimelock);
        assertEq(fee.timelock(), newTimelock);
    }

    function testSetTimelock_OnlyAdmin() public {
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, user, DEFAULT_ADMIN_ROLE));
        fee.setTimelock(makeAddr("timelock"));
    }

    function testSetTimelock_RejectsZero() public {
        vm.prank(admin);
        vm.expectRevert("zero address");
        fee.setTimelock(address(0));
    }
}
