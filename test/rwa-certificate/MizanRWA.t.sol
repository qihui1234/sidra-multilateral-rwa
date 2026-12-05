// SPDX-License-Identifier: MIT
// MizanRWA 单元测试 — Foundry/Forge 风格
// 运行：forge test --match-contract MizanRWATest -vv

pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import "../../contracts/rwa-certificate/MizanRWA.sol.example";

contract MizanRWATest is Test {
    // OpenZeppelin v5 uses custom errors instead of revert strings
    bytes4 constant AC_UNAUTHORIZED = 0xe2517d3f; // AccessControlUnauthorizedAccount(address,bytes32)
    bytes4 constant ENFORCED_PAUSE = 0xd93c0665; // EnforcedPause()
    bytes32 constant DEFAULT_ADMIN_ROLE = 0x00;
    bytes32 constant MINTER_ROLE = keccak256("MINTER_ROLE");

    MizanRWAExample rwa;
    address producer = makeAddr("producer");
    address buyer = makeAddr("buyer");
    address minter = makeAddr("minter");
    address admin = address(this);

    event BatchMinted(uint256 indexed batchId, address indexed producer, bytes32 inspectionHash);
    event BatchTransferred(uint256 indexed batchId, address indexed from, address indexed to);
    event BatchBurned(uint256 indexed batchId, address indexed burner);

    function setUp() public {
        rwa = new MizanRWAExample();
        // Grant MINTER_ROLE to minter
        bytes32 MINTER_ROLE = keccak256("MINTER_ROLE");
        vm.prank(admin);
        rwa.grantRole(MINTER_ROLE, minter);
    }

    // ===== Basic mint tests =====
    function testMintBatch_EmitsEventAndStoresData() public {
        bytes32 hash = keccak256("inspection-report-1");
        vm.expectEmit(true, true, true, true);
        emit BatchMinted(1, minter, hash);

        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(hash);
        assertEq(batchId, 1);

        MizanRWAExample.Batch memory batch = rwa.getBatch(1);
        assertEq(batch.inspectionHash, hash);
        assertEq(batch.producer, minter);
        assertTrue(batch.exists);
        assertGt(batch.createdAt, 0);
    }

    function testMintBatch_MultipleBatchesIncrementId() public {
        vm.prank(minter);
        rwa.mintBatch(keccak256("report-1"));
        vm.prank(minter);
        rwa.mintBatch(keccak256("report-2"));
        vm.prank(minter);
        rwa.mintBatch(keccak256("report-3"));

        assertEq(rwa.nextBatchId(), 4);
        assertTrue(rwa.getBatch(1).exists);
        assertTrue(rwa.getBatch(2).exists);
        assertTrue(rwa.getBatch(3).exists);
    }

    function testGetBatch_RevertsForNonExistent() public {
        vm.expectRevert("no such batch");
        rwa.getBatch(999);
    }

    function testAdminIsDeployer() public {
        assertEq(rwa.owner(), admin);
    }

    function testMinterRoleRequiredForMint() public {
        vm.prank(producer);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, producer, MINTER_ROLE));
        rwa.mintBatch(keccak256("report-1"));
    }

    // ===== ERC721 ownership tests =====
    function testMintBatch_MintsERC721Token() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        assertEq(rwa.ownerOf(batchId), minter);
        assertEq(rwa.balanceOf(minter), 1);
    }

    function testOwnerOfBatch_ReturnsCorrectOwner() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        assertEq(rwa.ownerOfBatch(batchId), minter);
    }

    // ===== Transfer tests =====
    function testTransferBatch_UpdatesOwner() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.prank(minter);
        rwa.transferBatch(batchId, buyer);

        assertEq(rwa.ownerOf(batchId), buyer);
        assertEq(rwa.ownerOfBatch(batchId), buyer);
        assertEq(rwa.balanceOf(minter), 0);
        assertEq(rwa.balanceOf(buyer), 1);
    }

    function testTransferBatch_EmitsEvent() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.expectEmit(true, true, true, true);
        emit BatchTransferred(batchId, minter, buyer);

        vm.prank(minter);
        rwa.transferBatch(batchId, buyer);
    }

    function testTransferBatch_RevertsIfNotOwner() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.prank(buyer);
        vm.expectRevert("not owner or approved");
        rwa.transferBatch(batchId, makeAddr("third"));
    }

    function testTransferBatch_RevertsForNonExistentBatch() public {
        vm.prank(minter);
        vm.expectRevert("no such batch");
        rwa.transferBatch(999, buyer);
    }

    function testTransferBatch_RevertsIfZeroAddress() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.prank(minter);
        vm.expectRevert("zero address");
        rwa.transferBatch(batchId, address(0));
    }

    function testTransferBatch_BatchTransfer() public {
        vm.prank(minter);
        uint256 batchId1 = rwa.mintBatch(keccak256("report-1"));
        vm.prank(minter);
        uint256 batchId2 = rwa.mintBatch(keccak256("report-2"));

        uint256[] memory batchIds = new uint256[](2);
        batchIds[0] = batchId1;
        batchIds[1] = batchId2;

        vm.prank(minter);
        rwa.transferBatch(minter, buyer, batchIds);

        assertEq(rwa.ownerOf(batchId1), buyer);
        assertEq(rwa.ownerOf(batchId2), buyer);
        assertEq(rwa.balanceOf(buyer), 2);
    }

    function testTransferBatch_ApprovedCanTransfer() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.prank(minter);
        rwa.approve(buyer, batchId);

        vm.prank(buyer);
        rwa.transferBatch(batchId, makeAddr("third"));

        assertEq(rwa.ownerOf(batchId), makeAddr("third"));
    }

    // ===== Burn tests =====
    function testBurnBatch_RemovesBatch() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.prank(minter);
        rwa.burnBatch(batchId);

        vm.expectRevert("no such batch");
        rwa.getBatch(batchId);
        assertEq(rwa.balanceOf(minter), 0);
    }

    function testBurnBatch_EmitsEvent() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.expectEmit(true, true, true, true);
        emit BatchBurned(batchId, minter);

        vm.prank(minter);
        rwa.burnBatch(batchId);
    }

    function testBurnBatch_AdminCanBurn() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.prank(admin);
        rwa.burnBatch(batchId);

        vm.expectRevert("no such batch");
        rwa.getBatch(batchId);
    }

    function testBurnBatch_RevertsIfNotOwnerOrAdmin() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.prank(buyer);
        vm.expectRevert("not owner or admin");
        rwa.burnBatch(batchId);
    }

    function testBurnBatch_RevertsForNonExistentBatch() public {
        vm.prank(minter);
        vm.expectRevert("no such batch");
        rwa.burnBatch(999);
    }

    function testBurnBatch_BatchBurn() public {
        vm.prank(minter);
        uint256 batchId1 = rwa.mintBatch(keccak256("report-1"));
        vm.prank(minter);
        uint256 batchId2 = rwa.mintBatch(keccak256("report-2"));

        uint256[] memory batchIds = new uint256[](2);
        batchIds[0] = batchId1;
        batchIds[1] = batchId2;

        vm.prank(minter);
        rwa.burnBatch(batchIds);

        vm.expectRevert("no such batch");
        rwa.getBatch(batchId1);
        vm.expectRevert("no such batch");
        rwa.getBatch(batchId2);
        assertEq(rwa.balanceOf(minter), 0);
    }

    // ===== Pause circuit breaker tests =====
    function testPause_OnlyAdmin() public {
        vm.prank(minter);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, minter, DEFAULT_ADMIN_ROLE));
        rwa.pause();
    }

    function testPause_BlocksMint() public {
        vm.prank(admin);
        rwa.pause();

        vm.prank(minter);
        vm.expectRevert(ENFORCED_PAUSE);
        rwa.mintBatch(keccak256("report-1"));
    }

    function testPause_BlocksTransfer() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.prank(admin);
        rwa.pause();

        vm.prank(minter);
        vm.expectRevert(ENFORCED_PAUSE);
        rwa.transferBatch(batchId, buyer);
    }

    function testPause_BlocksBurn() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.prank(admin);
        rwa.pause();

        vm.prank(minter);
        vm.expectRevert(ENFORCED_PAUSE);
        rwa.burnBatch(batchId);
    }

    function testUnpause_ResumesOperations() public {
        vm.prank(admin);
        rwa.pause();
        vm.prank(admin);
        rwa.unpause();

        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));
        assertEq(rwa.ownerOf(batchId), minter);

        vm.prank(minter);
        rwa.transferBatch(batchId, buyer);
        assertEq(rwa.ownerOf(batchId), buyer);
    }

    // ===== UUPS upgrade authorization =====
    function testUpgradeAuth_OnlyAdmin() public {
        MizanRWAExample impl = new MizanRWAExample();
        MizanRWAExample newImpl = new MizanRWAExample();
        ERC1967Proxy proxy = new ERC1967Proxy(
            address(impl),
            abi.encodeWithSelector(MizanRWAExample.initialize.selector)
        );
        MizanRWAExample proxied = MizanRWAExample(address(proxy));
        // Proxy storage starts at zero; initialize() must set ID counters explicitly.
        assertEq(proxied.nextBatchId(), 1);

        // Non-admin cannot upgrade.
        vm.prank(buyer);
        vm.expectRevert(abi.encodeWithSelector(AC_UNAUTHORIZED, buyer, DEFAULT_ADMIN_ROLE));
        proxied.upgradeToAndCall(address(newImpl), "");

        // Admin can upgrade.
        vm.prank(admin);
        proxied.upgradeToAndCall(address(newImpl), "");
    }

    // ===== Standard ERC721 transfer syncs batchOwner (bypass fix) =====
    function testStandardTransferFrom_SyncsBatchOwner() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.prank(minter);
        rwa.transferFrom(minter, buyer, batchId);

        assertEq(rwa.ownerOf(batchId), buyer);
        assertEq(rwa.ownerOfBatch(batchId), buyer);
    }

    function testSafeTransferFrom_SyncsBatchOwner() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.prank(minter);
        rwa.safeTransferFrom(minter, buyer, batchId);

        assertEq(rwa.ownerOf(batchId), buyer);
        assertEq(rwa.ownerOfBatch(batchId), buyer);
    }

    function testStandardTransferFrom_AfterTransfer_NewOwnerCanBurn() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));

        vm.prank(minter);
        rwa.transferFrom(minter, buyer, batchId);

        // New owner can burn via business logic now that batchOwner is synced
        vm.prank(buyer);
        rwa.burnBatch(batchId);
        vm.expectRevert("no such batch");
        rwa.getBatch(batchId);
    }

    // ===== batch size bounds (gas DoS guard) =====
    function testTransferBatch_RejectsOversizedArray() public {
        uint256[] memory ids = new uint256[](rwa.MAX_BATCH_SIZE() + 1);
        vm.prank(minter);
        vm.expectRevert("invalid batch size");
        rwa.transferBatch(minter, buyer, ids);
    }

    function testTransferBatch_RejectsEmptyArray() public {
        uint256[] memory ids = new uint256[](0);
        vm.prank(minter);
        vm.expectRevert("invalid batch size");
        rwa.transferBatch(minter, buyer, ids);
    }

    function testBurnBatch_RejectsOversizedArray() public {
        uint256[] memory ids = new uint256[](rwa.MAX_BATCH_SIZE() + 1);
        vm.prank(minter);
        vm.expectRevert("invalid batch size");
        rwa.burnBatch(ids);
    }

    function testBurnBatch_RejectsEmptyArray() public {
        uint256[] memory ids = new uint256[](0);
        vm.prank(minter);
        vm.expectRevert("invalid batch size");
        rwa.burnBatch(ids);
    }

    function testStandardTransferFrom_BlockedWhenPaused() public {
        vm.prank(minter);
        uint256 batchId = rwa.mintBatch(keccak256("report-1"));
        vm.prank(admin);
        rwa.pause();

        vm.prank(minter);
        vm.expectRevert(ENFORCED_PAUSE);
        rwa.transferFrom(minter, buyer, batchId);
    }
}
