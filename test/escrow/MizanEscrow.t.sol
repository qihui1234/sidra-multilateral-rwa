// SPDX-License-Identifier: MIT
// MizanEscrow 单元测试 — Foundry/Forge 风格
// 运行：forge test --match-contract MizanEscrowTest -vv

pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import "../../contracts/escrow/MizanEscrow.sol";

// Helpers for transfer->call safety.
// A seller that rejects all incoming ETH (e.g. a multisig with a reverting hook).
contract RejectETH {
    receive() external payable {
        revert("no eth");
    }
}

// A contract wallet whose receive() writes storage (>2300 gas). This is exactly
// the case where the old payable.transfer() would fail but call() succeeds.
contract GasHungrySeller {
    uint256 public payments;
    receive() external payable {
        payments += 1;
    }
}

// A buyer that can create a deal (forwarding value) but rejects any refund.
contract RejectingBuyer {
    function createDeal(address _escrow, address _seller) external payable {
        MizanEscrowExample(_escrow).createDeal{value: msg.value}(_seller);
    }

    function dispute(address _escrow, uint256 _dealId) external {
        MizanEscrowExample(_escrow).dispute(_dealId);
    }

    function triggerTimeoutRefund(address _escrow, uint256 _dealId) external {
        MizanEscrowExample(_escrow).timeoutRefund(_dealId);
    }

    receive() external payable {
        revert("no eth");
    }
}

contract MizanEscrowTest is Test {
    // OpenZeppelin v5 uses custom errors instead of revert strings
    bytes4 constant AC_UNAUTHORIZED = 0xe2517d3f; // AccessControlUnauthorizedAccount(address,bytes32)
    bytes4 constant ENFORCED_PAUSE = 0xd93c0665; // EnforcedPause()
    bytes32 constant DEFAULT_ADMIN_ROLE = 0x00;
    bytes32 constant ARBITRATOR_ROLE = keccak256("ARBITRATOR_ROLE");

    MizanEscrowExample escrow;
    address buyer = makeAddr("buyer");
    address seller = makeAddr("seller");
    address arbitrator = makeAddr("arbitrator");
    address admin = address(this);

    event DealCreated(uint256 indexed dealId, address indexed buyer, address indexed seller, uint256 amount, uint256 timeoutAt);
    event DealTermsSet(uint256 indexed dealId, bytes32 contractHash, bytes32 verificationHash, uint256 totalAmount, uint256 installmentIndex, uint256 installmentCount);
    event DealArbitrated(uint256 indexed dealId, address indexed arbitrator, bool buyerWins);
    event DealRefunded(uint256 indexed dealId, address indexed buyer, uint256 amount);

    function setUp() public {
        vm.deal(buyer, 100 ether);
        vm.deal(seller, 100 ether);
        escrow = new MizanEscrowExample();
        // Grant ARBITRATOR_ROLE to arbitrator
        bytes32 ARBITRATOR_ROLE = keccak256("ARBITRATOR_ROLE");
        vm.prank(admin);
        escrow.grantRole(ARBITRATOR_ROLE, arbitrator);
    }

    // ===== Basic deal creation tests =====
    function testCreateDeal_EmitsEventAndStoresData() public {
        uint256 amount = 1 ether;
        vm.expectEmit(true, true, true, true);
        emit DealCreated(1, buyer, seller, amount, block.timestamp + 30 days);

        vm.prank(buyer);
        uint256 dealId = escrow.createDeal{value: amount}(seller);

        assertEq(dealId, 1);
        MizanEscrowExample.Deal memory d = escrow.getDeal(1);
        assertEq(d.buyer, buyer);
        assertEq(d.seller, seller);
        assertEq(d.amount, amount);
        assertFalse(d.released);
        assertFalse(d.disputed);
        assertFalse(d.refunded);
        assertTrue(d.exists);
        assertEq(d.timeoutAt, block.timestamp + 30 days);
    }

    function testCreateDeal_RevertsForZeroAmount() public {
        vm.prank(buyer);
        vm.expectRevert("zero amount");
        escrow.createDeal{value: 0}(seller);
    }

    // ===== Release tests =====
    function testRelease_TransfersFundsToSeller() public {
        uint256 amount = 2 ether;
        vm.prank(buyer);
        escrow.createDeal{value: amount}(seller);

        uint256 sellerBalBefore = seller.balance;
        vm.prank(buyer);
        escrow.release(1);

        assertEq(seller.balance, sellerBalBefore + amount);
        MizanEscrowExample.Deal memory d = escrow.getDeal(1);
        assertTrue(d.released);
    }

    function testRelease_RevertsIfNotBuyer() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);

        vm.prank(seller);
        vm.expectRevert("only buyer");
        escrow.release(1);
    }

    function testRelease_RevertsIfAlreadyReleased() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);
        vm.prank(buyer);
        escrow.release(1);

        vm.prank(buyer);
        vm.expectRevert("invalid deal state");
        escrow.release(1);
    }

    function testRelease_RevertsForNonExistentDeal() public {
        vm.expectRevert("invalid deal state");
        escrow.release(999);
    }

    // ===== Dispute tests =====
    function testDispute_BuyerCanDispute() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);

        vm.prank(buyer);
        escrow.dispute(1);

        MizanEscrowExample.Deal memory d = escrow.getDeal(1);
        assertTrue(d.disputed);
    }

    function testDispute_SellerCanDispute() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);

        vm.prank(seller);
        escrow.dispute(1);

        MizanEscrowExample.Deal memory d = escrow.getDeal(1);
        assertTrue(d.disputed);
    }

    function testDispute_RevertsIfNotParty() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);

        address third = makeAddr("third");
        vm.prank(third);
        vm.expectRevert("only parties");
        escrow.dispute(1);
    }

    function testDispute_RevertsIfAlreadyReleased() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);
        vm.prank(buyer);
        escrow.release(1);

        vm.prank(buyer);
        vm.expectRevert("invalid deal state");
        escrow.dispute(1);
    }

    function testDispute_RevertsIfAlreadyRefunded() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);
        // Fast-forward past timeout
        vm.warp(block.timestamp + 30 days + 1);
        vm.prank(buyer);
        escrow.timeoutRefund(1);

        vm.prank(buyer);
        vm.expectRevert("invalid deal state");
        escrow.dispute(1);
    }

    function testDispute_RevertsIfAlreadyDisputed() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);
        vm.prank(buyer);
        escrow.dispute(1);

        vm.prank(seller);
        vm.expectRevert("invalid deal state");
        escrow.dispute(1);
    }

    // ===== Arbitration tests =====
    function testArbitrate_OnlyArbitrator() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);
        vm.prank(buyer);
        escrow.dispute(1);

        vm.prank(buyer);
        vm.expectRevert("not arbitrator");
        escrow.arbitrate(1, true);
    }

    function testArbitrate_BuyerWins_RefundsBuyer() public {
        uint256 amount = 1 ether;
        vm.prank(buyer);
        escrow.createDeal{value: amount}(seller);
        vm.prank(buyer);
        escrow.dispute(1);

        uint256 buyerBalBefore = buyer.balance;
        vm.prank(arbitrator);
        escrow.arbitrate(1, true); // buyer wins

        assertEq(buyer.balance, buyerBalBefore + amount);
        MizanEscrowExample.Deal memory d = escrow.getDeal(1);
        assertTrue(d.refunded);
        assertFalse(d.released);
    }

    function testArbitrate_SellerWins_ReleasesToSeller() public {
        uint256 amount = 1 ether;
        vm.prank(buyer);
        escrow.createDeal{value: amount}(seller);
        vm.prank(seller);
        escrow.dispute(1);

        uint256 sellerBalBefore = seller.balance;
        vm.prank(arbitrator);
        escrow.arbitrate(1, false); // seller wins

        assertEq(seller.balance, sellerBalBefore + amount);
        MizanEscrowExample.Deal memory d = escrow.getDeal(1);
        assertTrue(d.released);
        assertFalse(d.refunded);
    }

    function testArbitrate_RevertsIfNotInDispute() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);

        vm.prank(arbitrator);
        vm.expectRevert("not in dispute");
        escrow.arbitrate(1, true);
    }

    function testArbitrate_EmitsEvents() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);
        vm.prank(buyer);
        escrow.dispute(1);

        vm.expectEmit(true, true, true, true);
        emit DealArbitrated(1, arbitrator, true);

        vm.prank(arbitrator);
        escrow.arbitrate(1, true);
    }

    // ===== Timeout refund tests =====
    function testTimeoutRefund_OnlyBuyer() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);

        // Fast-forward past timeout
        vm.warp(block.timestamp + 30 days + 1);

        vm.prank(seller);
        vm.expectRevert("only buyer");
        escrow.timeoutRefund(1);
    }

    function testTimeoutRefund_AfterTimeout_RefundsBuyer() public {
        uint256 amount = 1 ether;
        vm.prank(buyer);
        escrow.createDeal{value: amount}(seller);

        // Fast-forward past timeout
        vm.warp(block.timestamp + 30 days + 1);

        uint256 buyerBalBefore = buyer.balance;
        vm.prank(buyer);
        escrow.timeoutRefund(1);

        assertEq(buyer.balance, buyerBalBefore + amount);
        MizanEscrowExample.Deal memory d = escrow.getDeal(1);
        assertTrue(d.refunded);
    }

    function testTimeoutRefund_BeforeTimeout_Reverts() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);

        vm.prank(buyer);
        vm.expectRevert("timeout not reached");
        escrow.timeoutRefund(1);
    }

    function testTimeoutRefund_RevertsIfAlreadyReleased() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);
        vm.prank(buyer);
        escrow.release(1);

        vm.warp(block.timestamp + 30 days + 1);
        vm.prank(buyer);
        vm.expectRevert("invalid deal state");
        escrow.timeoutRefund(1);
    }

    function testTimeoutRefund_RevertsIfDisputed() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);
        vm.prank(buyer);
        escrow.dispute(1);

        vm.warp(block.timestamp + 30 days + 1);
        vm.prank(buyer);
        vm.expectRevert("invalid deal state");
        escrow.timeoutRefund(1);
    }

    function testTimeoutRefund_EmitsEvent() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);

        vm.warp(block.timestamp + 30 days + 1);

        vm.expectEmit(true, true, true, true);
        emit DealRefunded(1, buyer, 1 ether);

        vm.prank(buyer);
        escrow.timeoutRefund(1);
    }

    // ===== Set arbitrator tests =====
    function testSetArbitrator_OnlyAdmin() public {
        vm.prank(buyer);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, buyer, DEFAULT_ADMIN_ROLE));
        escrow.setArbitrator(arbitrator, true);
    }

    function testSetArbitrator_GrantsRole() public {
        address newArbitrator = makeAddr("newArbitrator");
        vm.prank(admin);
        escrow.setArbitrator(newArbitrator, true);

        bytes32 ARBITRATOR_ROLE = keccak256("ARBITRATOR_ROLE");
        assertTrue(escrow.hasRole(ARBITRATOR_ROLE, newArbitrator));
    }

    function testSetArbitrator_RevokesRole() public {
        vm.prank(admin);
        escrow.setArbitrator(arbitrator, false);

        bytes32 ARBITRATOR_ROLE = keccak256("ARBITRATOR_ROLE");
        assertFalse(escrow.hasRole(ARBITRATOR_ROLE, arbitrator));
    }

    // ===== Pause circuit breaker tests =====
    function testPause_OnlyAdmin() public {
        vm.prank(buyer);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, buyer, DEFAULT_ADMIN_ROLE));
        escrow.pause();
    }

    function testPause_BlocksCreateDeal() public {
        vm.prank(admin);
        escrow.pause();

        vm.prank(buyer);
        vm.expectRevert(ENFORCED_PAUSE);
        escrow.createDeal{value: 1 ether}(seller);
    }

    function testPause_BlocksRelease() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);

        vm.prank(admin);
        escrow.pause();

        vm.prank(buyer);
        vm.expectRevert(ENFORCED_PAUSE);
        escrow.release(1);
    }

    function testPause_BlocksDispute() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);

        vm.prank(admin);
        escrow.pause();

        vm.prank(buyer);
        vm.expectRevert(ENFORCED_PAUSE);
        escrow.dispute(1);
    }

    function testPause_BlocksArbitrate() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);
        vm.prank(buyer);
        escrow.dispute(1);

        vm.prank(admin);
        escrow.pause();

        vm.prank(arbitrator);
        vm.expectRevert(ENFORCED_PAUSE);
        escrow.arbitrate(1, true);
    }

    function testPause_BlocksTimeoutRefund() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);

        vm.prank(admin);
        escrow.pause();

        vm.warp(block.timestamp + 30 days + 1);
        vm.prank(buyer);
        vm.expectRevert(ENFORCED_PAUSE);
        escrow.timeoutRefund(1);
    }

    function testUnpause_ResumesOperations() public {
        vm.prank(admin);
        escrow.pause();
        vm.prank(admin);
        escrow.unpause();

        vm.prank(buyer);
        uint256 dealId = escrow.createDeal{value: 1 ether}(seller);
        assertEq(dealId, 1);

        vm.prank(buyer);
        escrow.release(1);
        MizanEscrowExample.Deal memory d = escrow.getDeal(1);
        assertTrue(d.released);
    }

    // ===== Platform never custodies funds =====
    function testNoPlatformCustody() public {
        uint256 amount = 1 ether;
        uint256 sellerBefore = seller.balance;
        vm.prank(buyer);
        escrow.createDeal{value: amount}(seller);
        // Pending: escrow is a pure pass-through holding the full amount.
        assertEq(address(escrow).balance, amount);

        vm.prank(buyer);
        escrow.release(1);
        // On release the seller gets the whole amount and escrow retains nothing.
        assertEq(seller.balance, sellerBefore + amount);
        assertEq(address(escrow).balance, 0);
    }

    // ===== UUPS upgrade authorization =====
    function testUpgradeAuth_OnlyAdmin() public {
        MizanEscrowExample impl = new MizanEscrowExample();
        MizanEscrowExample newImpl = new MizanEscrowExample();
        ERC1967Proxy proxy = new ERC1967Proxy(
            address(impl),
            abi.encodeWithSelector(MizanEscrowExample.initialize.selector)
        );
        MizanEscrowExample proxied = MizanEscrowExample(address(proxy));

        // Non-admin cannot upgrade.
        vm.prank(buyer);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, buyer, DEFAULT_ADMIN_ROLE));
        proxied.upgradeToAndCall(address(newImpl), "");

        // Admin can upgrade.
        vm.prank(admin);
        proxied.upgradeToAndCall(address(newImpl), "");
    }

    // ===== transfer -> call safety =====
    function testRelease_ToGasHungryContractWallet_Succeeds() public {
        GasHungrySeller sellerContract = new GasHungrySeller();
        uint256 amount = 1 ether;
        vm.prank(buyer);
        escrow.createDeal{value: amount}(address(sellerContract));

        vm.prank(buyer);
        escrow.release(1);

        assertEq(sellerContract.payments(), 1);
        assertEq(address(sellerContract).balance, amount);
        assertTrue(escrow.getDeal(1).released);
    }

    function testRelease_ToRejectingSeller_RevertsAndKeepsFunds() public {
        RejectETH rejecter = new RejectETH();
        uint256 amount = 1 ether;
        vm.prank(buyer);
        escrow.createDeal{value: amount}(address(rejecter));

        vm.prank(buyer);
        vm.expectRevert("ETH transfer failed");
        escrow.release(1);

        assertEq(address(escrow).balance, amount);
        assertFalse(escrow.getDeal(1).released);
    }

    function testArbitrate_ToGasHungrySeller_Succeeds() public {
        GasHungrySeller sellerContract = new GasHungrySeller();
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(address(sellerContract));
        vm.prank(buyer);
        escrow.dispute(1);

        vm.prank(arbitrator);
        escrow.arbitrate(1, false); // seller wins

        assertEq(sellerContract.payments(), 1);
        assertTrue(escrow.getDeal(1).released);
    }

    function testArbitrate_RejectingBuyer_RevertsAndKeepsFunds() public {
        RejectingBuyer rejectingBuyer = new RejectingBuyer();
        vm.deal(address(rejectingBuyer), 1 ether);
        rejectingBuyer.createDeal{value: 1 ether}(address(escrow), seller);
        rejectingBuyer.dispute(address(escrow), 1);

        vm.prank(arbitrator);
        vm.expectRevert("ETH transfer failed");
        escrow.arbitrate(1, true); // buyer wins -> refund to rejecting contract

        assertEq(address(escrow).balance, 1 ether);
        assertFalse(escrow.getDeal(1).refunded);
    }

    function testTimeoutRefund_ToRejectingBuyer_Reverts() public {
        RejectingBuyer rejectingBuyer = new RejectingBuyer();
        vm.deal(address(rejectingBuyer), 1 ether);
        rejectingBuyer.createDeal{value: 1 ether}(address(escrow), seller);
        vm.warp(block.timestamp + 30 days + 1);

        vm.expectRevert("ETH transfer failed");
        rejectingBuyer.triggerTimeoutRefund(address(escrow), 1);

        assertEq(address(escrow).balance, 1 ether);
        assertFalse(escrow.getDeal(1).refunded);
    }

    // ===== initializer lock / proxy deployment =====
    function testImplementationCannotBeReinitialized() public {
        vm.expectRevert(abi.encodeWithSignature("InvalidInitialization()"));
        escrow.initialize();
    }

    function testProxyDeployment_InitializeGrantsAdmin() public {
        MizanEscrowExample impl = new MizanEscrowExample();
        ERC1967Proxy proxy = new ERC1967Proxy(
            address(impl),
            abi.encodeWithSelector(MizanEscrowExample.initialize.selector)
        );
        MizanEscrowExample proxied = MizanEscrowExample(address(proxy));
        assertTrue(proxied.hasRole(DEFAULT_ADMIN_ROLE, admin));
        assertTrue(proxied.hasRole(ARBITRATOR_ROLE, admin));
        assertEq(proxied.owner(), admin);
        // Proxy storage starts at zero; initialize() must set ID counters explicitly.
        assertEq(proxied.nextDealId(), 1);
    }

    function testProxyDeployment_FirstDealIdIsOne() public {
        MizanEscrowExample impl = new MizanEscrowExample();
        ERC1967Proxy proxy = new ERC1967Proxy(
            address(impl),
            abi.encodeWithSelector(MizanEscrowExample.initialize.selector)
        );
        MizanEscrowExample proxied = MizanEscrowExample(address(proxy));
        vm.deal(buyer, 1 ether);
        vm.prank(buyer);
        uint256 dealId = proxied.createDeal{value: 1 ether}(seller);
        assertEq(dealId, 1);
    }

    // ===== updateDefaultTimeout actually changes state =====
    function testUpdateDefaultTimeout_ChangesFutureDeals() public {
        assertEq(escrow.defaultTimeout(), 30 days);

        uint256 newTimeout = 7 days;
        vm.prank(admin);
        escrow.updateDefaultTimeout(newTimeout);
        assertEq(escrow.defaultTimeout(), newTimeout);

        // A deal created after the update uses the new timeout.
        vm.prank(buyer);
        uint256 dealId = escrow.createDeal{value: 1 ether}(seller);
        assertEq(escrow.getDeal(dealId).timeoutAt, block.timestamp + newTimeout);
    }

    function testUpdateDefaultTimeout_DoesNotAffectExistingDeals() public {
        vm.prank(buyer);
        escrow.createDeal{value: 1 ether}(seller);
        uint256 oldTimeoutAt = escrow.getDeal(1).timeoutAt;

        vm.prank(admin);
        escrow.updateDefaultTimeout(1 days);

        assertEq(escrow.getDeal(1).timeoutAt, oldTimeoutAt);
    }

    function testUpdateDefaultTimeout_OnlyAdmin() public {
        vm.prank(buyer);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, buyer, DEFAULT_ADMIN_ROLE));
        escrow.updateDefaultTimeout(1 days);
    }

    function testUpdateDefaultTimeout_RejectsZero() public {
        vm.prank(admin);
        vm.expectRevert("timeout must be > 0");
        escrow.updateDefaultTimeout(0);
    }

    // ===== Structured deal terms (contract hash / installment / custom timeout) =====
    function testCreateDealWithTerms_StoresStructuredMetadata() public {
        bytes32 contractHash = keccak256("off-chain contract v1");
        bytes32 verificationHash = keccak256("kyb credential hash");
        uint256 total = 10 ether; // declared contract total, NOT the locked amount
        uint256 locked = 2 ether; // prepayment installment

        vm.prank(buyer);
        uint256 dealId = escrow.createDealWithTerms{value: locked}(
            seller, 0, contractHash, verificationHash, total, 1, 3
        );

        MizanEscrowExample.DealTerms memory t = escrow.getDealTerms(dealId);
        assertTrue(t.structured);
        assertEq(t.contractHash, contractHash);
        assertEq(t.verificationHash, verificationHash);
        assertEq(t.totalAmount, total);
        assertEq(t.installmentIndex, 1);
        assertEq(t.installmentCount, 3);
        // Only msg.value is locked; declared total is metadata.
        assertEq(escrow.getDeal(dealId).amount, locked);
        assertEq(address(escrow).balance, locked);
    }

    function testCreateDealWithTerms_CustomTimeoutOverridesDefault() public {
        uint256 custom = 90 days;
        vm.prank(buyer);
        uint256 dealId = escrow.createDealWithTerms{value: 1 ether}(
            seller, custom, bytes32(0), bytes32(0), 0, 0, 0
        );
        assertEq(escrow.getDeal(dealId).timeoutAt, block.timestamp + custom);
        assertEq(escrow.defaultTimeout(), 30 days); // global default unchanged
    }

    function testCreateDealWithTerms_ZeroTimeoutUsesDefault() public {
        vm.prank(buyer);
        uint256 dealId = escrow.createDealWithTerms{value: 1 ether}(
            seller, 0, bytes32(0), bytes32(0), 0, 0, 0
        );
        assertEq(escrow.getDeal(dealId).timeoutAt, block.timestamp + 30 days);
    }

    function testCreateDeal_Legacy_LeavesTermsUnstructured() public {
        vm.prank(buyer);
        uint256 dealId = escrow.createDeal{value: 1 ether}(seller);
        MizanEscrowExample.DealTerms memory t = escrow.getDealTerms(dealId);
        assertFalse(t.structured);
        assertEq(t.contractHash, bytes32(0));
    }

    function testCreateDealWithTerms_EmitsTermsEvent() public {
        bytes32 contractHash = keccak256("c");
        bytes32 verificationHash = keccak256("v");
        vm.expectEmit(true, false, false, true);
        emit DealTermsSet(1, contractHash, verificationHash, 5 ether, 2, 2);
        vm.prank(buyer);
        escrow.createDealWithTerms{value: 1 ether}(seller, 0, contractHash, verificationHash, 5 ether, 2, 2);
    }

    function testCreateDealWithTerms_ReleaseStillWorks() public {
        vm.prank(buyer);
        uint256 dealId = escrow.createDealWithTerms{value: 2 ether}(
            seller, 60 days, keccak256("c"), bytes32(0), 10 ether, 1, 2
        );
        uint256 before = seller.balance;
        vm.prank(buyer);
        escrow.release(dealId);
        assertEq(seller.balance, before + 2 ether);
        assertEq(address(escrow).balance, 0);
    }
}
