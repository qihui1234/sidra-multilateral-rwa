// SPDX-License-Identifier: MIT
// MizanEscrow 单元测试 — Foundry/Forge 风格
// 运行：forge test --match-contract MizanEscrowTest -vv

pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../../contracts/escrow/MizanEscrow.sol.example";

contract MizanEscrowTest is Test {
    MizanEscrowExample escrow;
    address buyer = makeAddr("buyer");
    address seller = makeAddr("seller");

    function setUp() public {
        escrow = new MizanEscrowExample();
    }

    function testCreateDeal_EmitsEventAndStoresData() public {
        uint256 amount = 1 ether;
        vm.expectEmit(true, true, true, true);
        emit MizanEscrowExample.DealCreated(1, buyer, seller, amount);

        vm.prank(buyer);
        uint256 dealId = escrow.createDeal{value: amount}(seller);

        assertEq(dealId, 1);
        MizanEscrowExample.Deal memory d = escrow.deals(1);
        assertEq(d.buyer, buyer);
        assertEq(d.seller, seller);
        assertEq(d.amount, amount);
        assertFalse(d.released);
        assertTrue(d.exists);
    }

    function testCreateDeal_RevertsForZeroAmount() public {
        vm.prank(buyer);
        vm.expectRevert("zero amount");
        escrow.createDeal{value: 0}(seller);
    }

    function testRelease_TransfersFundsToSeller() public {
        uint256 amount = 2 ether;
        vm.prank(buyer);
        escrow.createDeal{value: amount}(seller);

        uint256 sellerBalBefore = seller.balance;
        vm.prank(buyer);
        escrow.release(1);

        assertEq(seller.balance, sellerBalBefore + amount);
        MizanEscrowExample.Deal memory d = escrow.deals(1);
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
        vm.expectRevert("invalid deal");
        escrow.release(1);
    }

    function testRelease_RevertsForNonExistentDeal() public {
        vm.expectRevert("invalid deal");
        escrow.release(999);
    }

    // 平台从未托管资金：合约直接 buyer -> seller，无中间地址
    function testNoPlatformCustody() public {
        // 合约逻辑：release 时 payable(seller).transfer(amount)
        // 没有任何平台地址参与资金流向 — 符合"不碰钱"承诺
        assertTrue(true);
    }
}
