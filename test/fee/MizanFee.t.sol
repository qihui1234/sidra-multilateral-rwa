// SPDX-License-Identifier: MIT
// MizanFee 单元测试 — Foundry/Forge 风格
// 运行：forge test --match-contract MizanFeeTest -vv

pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import "../../contracts/fee/MizanFee.sol";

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

    function _deliverAndSettle(uint256 _id) internal {
        fee.markDelivered(_id, keccak256("evidence"));
        vm.warp(block.timestamp + 48 hours + 1);
        fee.settleServiceFee(_id);
    }

    // ===== Basic fee payment tests =====
    function testPay_InspectionOnChain_ExactFeeRequired() public {
        uint256 expected = 0.001 ether;
        vm.prank(user);
        uint256 id = fee.pay{value: expected}(MizanFeeExample.Service.InspectionOnChain);
        uint256 amount;
        MizanFeeExample.ReceiptState state;
        (, , amount, , , , , , , state) = fee.getReceipt(id);
        assertEq(amount, expected);
        assertEq(uint8(state), uint8(MizanFeeExample.ReceiptState.AwaitingDelivery));
        assertEq(treasury.balance, 0, "fee must be reserved, not paid out before delivery");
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
        uint256 before = address(fee).balance;
        vm.warp(block.timestamp + 365 days);
        assertEq(fee.flatFee(MizanFeeExample.Service.InspectionOnChain), f);
        vm.prank(user);
        uint256 id = fee.pay{value: f}(MizanFeeExample.Service.InspectionOnChain);
        uint256 amount;
        (, , amount, , , , , , , ) = fee.getReceipt(id);
        assertEq(amount, f);
        assertEq(address(fee).balance, before + f);
    }

    function testTreasuryReceivesFees() public {
        uint256 before = treasury.balance;
        uint256 f = fee.flatFee(MizanFeeExample.Service.BatchMint);
        vm.prank(user);
        uint256 id = fee.pay{value: f}(MizanFeeExample.Service.BatchMint);
        assertEq(treasury.balance, before, "not settled before delivery");
        _deliverAndSettle(id);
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
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        assertGt(id, 0);
        assertEq(address(fee).balance, 0.001 ether);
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
        uint256 id = fee.pay{value: f}(MizanFeeExample.Service.InspectionOnChain);
        _deliverAndSettle(id);

        assertEq(treasuryContract.deposits(), 1);
        assertEq(address(treasuryContract).balance, f);
    }

    function testSettle_ToRejectingTreasury_RevertsAndKeepsFunds() public {
        RejectTreasury rejecter = new RejectTreasury();
        vm.prank(admin);
        fee.updateTreasury(address(rejecter));

        uint256 f = fee.flatFee(MizanFeeExample.Service.InspectionOnChain);
        uint256 userBalBefore = user.balance;
        vm.prank(user);
        uint256 id = fee.pay{value: f}(MizanFeeExample.Service.InspectionOnChain);
        assertEq(address(fee).balance, f);

        fee.markDelivered(id, keccak256("evidence"));
        vm.warp(block.timestamp + 48 hours + 1);
        vm.expectRevert("ETH transfer failed");
        fee.settleServiceFee(id);

        // State rollback: funds stay in the contract, receipt stays Delivered.
        assertEq(address(fee).balance, f);
        assertEq(user.balance, userBalBefore - f);
        (, , , , , , , , , MizanFeeExample.ReceiptState state) = fee.getReceipt(id);
        assertEq(uint8(state), uint8(MizanFeeExample.ReceiptState.Delivered));
    }

    function testRejectingTreasury_FundsCanStillBeRefundedByArbitrator() public {
        RejectTreasury rejecter = new RejectTreasury();
        vm.prank(admin);
        fee.updateTreasury(address(rejecter));

        uint256 f = fee.flatFee(MizanFeeExample.Service.InspectionOnChain);
        uint256 userBalBefore = user.balance;
        vm.prank(user);
        uint256 id = fee.pay{value: f}(MizanFeeExample.Service.InspectionOnChain);

        fee.markDelivered(id, keccak256("evidence"));
        vm.prank(user);
        fee.rejectDelivery(id, keccak256("reason"));
        fee.resolveDeliveryDispute(id, false);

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

    // ===== Delivery binding: settlement =====
    function testSettle_BeforeDelivery_Reverts() public {
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        vm.expectRevert("not delivered");
        fee.settleServiceFee(id);
    }

    function testSettle_WithinDisputeWindow_Reverts() public {
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        uint256 deliveredAt = block.timestamp;
        fee.markDelivered(id, keccak256("evidence"));
        vm.expectRevert("dispute window active");
        fee.settleServiceFee(id);
        vm.warp(deliveredAt + 48 hours - 1);
        vm.expectRevert("dispute window active");
        fee.settleServiceFee(id);
        vm.warp(deliveredAt + 48 hours);
        fee.settleServiceFee(id);
        assertEq(treasury.balance, 0.001 ether);
    }

    function testSettle_Twice_Reverts() public {
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        _deliverAndSettle(id);
        vm.expectRevert("not delivered");
        fee.settleServiceFee(id);
    }

    function testPayForService_RecordsRefAndCustomDeadline() public {
        bytes32 ref = keccak256("deal-42");
        uint256 deadline = block.timestamp + 3 days;
        vm.prank(user);
        uint256 id = fee.payForService{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain, ref, deadline);
        address payer;
        uint256 amount;
        bytes32 storedRef;
        uint256 due;
        MizanFeeExample.ReceiptState state;
        (payer, , amount, storedRef, , , , due, , state) = fee.getReceipt(id);
        assertEq(payer, user);
        assertEq(amount, 0.001 ether);
        assertEq(storedRef, ref);
        assertEq(due, deadline);
        assertEq(uint8(state), uint8(MizanFeeExample.ReceiptState.AwaitingDelivery));
    }

    function testPayForService_RejectsPastDeadline() public {
        vm.prank(user);
        vm.expectRevert("deadline must be future");
        fee.payForService{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain, bytes32(0), block.timestamp);
    }

    // ===== Delivery confirmation =====
    function testMarkDelivered_OnlyConfirmer() public {
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, user, keccak256("DELIVERY_CONFIRMER_ROLE")));
        fee.markDelivered(id, keccak256("evidence"));
    }

    function testMarkDelivered_AfterDeadline_Reverts() public {
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        vm.warp(block.timestamp + 7 days + 1);
        vm.expectRevert("delivery deadline passed");
        fee.markDelivered(id, keccak256("evidence"));
    }

    function testMarkDelivered_RequiresEvidence() public {
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        vm.expectRevert("evidence required");
        fee.markDelivered(id, bytes32(0));
    }

    // ===== Refunds =====
    function testRefund_AfterDeadline_Succeeds() public {
        uint256 userBefore = user.balance;
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        vm.warp(block.timestamp + 7 days + 1);
        vm.prank(user);
        fee.refundIfUndelivered(id);
        assertEq(treasury.balance, 0);
        assertEq(address(fee).balance, 0);
        assertEq(user.balance, userBefore);
        (, , , , , , , , , MizanFeeExample.ReceiptState state) = fee.getReceipt(id);
        assertEq(uint8(state), uint8(MizanFeeExample.ReceiptState.Refunded));
    }

    function testRefund_BeforeDeadline_Reverts() public {
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        vm.prank(user);
        vm.expectRevert("deadline not reached");
        fee.refundIfUndelivered(id);
    }

    function testRefund_OnlyPayer() public {
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        vm.warp(block.timestamp + 7 days + 1);
        vm.prank(makeAddr("stranger"));
        vm.expectRevert("only payer");
        fee.refundIfUndelivered(id);
    }

    function testRefund_WhilePaused_StillWorks() public {
        uint256 userBefore = user.balance;
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        vm.prank(admin);
        fee.pause();
        vm.warp(block.timestamp + 7 days + 1);
        vm.prank(user);
        fee.refundIfUndelivered(id);
        assertEq(user.balance, userBefore);
        assertEq(address(fee).balance, 0);
    }

    function testRefund_AfterMarkDelivered_Reverts() public {
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        fee.markDelivered(id, keccak256("evidence"));
        vm.warp(block.timestamp + 8 days);
        vm.prank(user);
        vm.expectRevert("not awaiting delivery");
        fee.refundIfUndelivered(id);
    }

    // ===== Dispute =====
    function testRejectDelivery_EntersDisputed() public {
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        fee.markDelivered(id, keccak256("evidence"));
        vm.prank(user);
        fee.rejectDelivery(id, keccak256("reason"));
        (, , , , , , , , , MizanFeeExample.ReceiptState state) = fee.getReceipt(id);
        assertEq(uint8(state), uint8(MizanFeeExample.ReceiptState.Disputed));
    }

    function testRejectDelivery_AfterWindow_Reverts() public {
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        fee.markDelivered(id, keccak256("evidence"));
        vm.warp(block.timestamp + 48 hours + 1);
        vm.prank(user);
        vm.expectRevert("dispute window closed");
        fee.rejectDelivery(id, keccak256("reason"));
    }

    function testResolveDispute_ProviderWins() public {
        uint256 before = treasury.balance;
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        fee.markDelivered(id, keccak256("evidence"));
        vm.prank(user);
        fee.rejectDelivery(id, keccak256("reason"));
        fee.resolveDeliveryDispute(id, true);
        assertEq(treasury.balance, before + 0.001 ether);
        assertEq(address(fee).balance, 0);
    }

    function testResolveDispute_PayerWins() public {
        uint256 userBefore = user.balance;
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        fee.markDelivered(id, keccak256("evidence"));
        vm.prank(user);
        fee.rejectDelivery(id, keccak256("reason"));
        fee.resolveDeliveryDispute(id, false);
        assertEq(user.balance, userBefore);
        assertEq(address(fee).balance, 0);
    }

    function testResolveDispute_OnlyArbitrator() public {
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        fee.markDelivered(id, keccak256("evidence"));
        vm.prank(user);
        fee.rejectDelivery(id, keccak256("reason"));
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, user, keccak256("FEE_ARBITRATOR_ROLE")));
        fee.resolveDeliveryDispute(id, true);
    }

    function testResolveDispute_WhilePaused_StillWorks() public {
        uint256 userBefore = user.balance;
        vm.prank(user);
        uint256 id = fee.pay{value: 0.001 ether}(MizanFeeExample.Service.InspectionOnChain);
        fee.markDelivered(id, keccak256("evidence"));
        vm.prank(user);
        fee.rejectDelivery(id, keccak256("reason"));
        vm.prank(admin);
        fee.pause();
        fee.resolveDeliveryDispute(id, false);
        assertEq(user.balance, userBefore);
    }

    // ===== Roles and deadline config =====
    function testDeliveryRoles_GrantedOnInitialize() public {
        assertTrue(fee.hasRole(keccak256("DELIVERY_CONFIRMER_ROLE"), admin));
        assertTrue(fee.hasRole(keccak256("FEE_ARBITRATOR_ROLE"), admin));
        assertEq(fee.defaultDeliveryDeadline(), 7 days);
    }

    function testSetDefaultDeliveryDeadline_OnlyAdmin() public {
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, user, DEFAULT_ADMIN_ROLE));
        fee.setDefaultDeliveryDeadline(3 days);
    }

    function testSetDefaultDeliveryDeadline_RejectsTooShort() public {
        vm.prank(admin);
        vm.expectRevert("deadline too short");
        fee.setDefaultDeliveryDeadline(1 minutes);
    }
}
