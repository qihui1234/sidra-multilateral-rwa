// SPDX-License-Identifier: MIT
// MizanRWA 单元测试 — Foundry/Forge 风格
// 运行：forge test --match-contract MizanRWATest -vv

pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../../contracts/rwa-certificate/MizanRWA.sol.example";

contract MizanRWATest is Test {
    MizanRWAExample rwa;

    function setUp() public {
        rwa = new MizanRWAExample();
    }

    function testMintBatch_EmitsEventAndStoresData() public {
        bytes32 hash = keccak256("inspection-report-1");
        vm.expectEmit(true, true, true, true);
        emit MizanRWAExample.BatchMinted(1, address(this), hash);

        uint256 batchId = rwa.mintBatch(hash);
        assertEq(batchId, 1);

        MizanRWAExample.Batch memory batch = rwa.getBatch(1);
        assertEq(batch.inspectionHash, hash);
        assertEq(batch.producer, address(this));
        assertTrue(batch.exists);
        assertGt(batch.createdAt, 0);
    }

    function testMintBatch_MultipleBatchesIncrementId() public {
        rwa.mintBatch(keccak256("report-1"));
        rwa.mintBatch(keccak256("report-2"));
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
        assertEq(rwa.admin(), address(this));
    }

    // 以下为里程碑 2 后续补全的测试点（待实现合约完善后）
    // function testTransferBatch_UpdatesProducer() public { /* ERC721/1155 扩展后 */ }
    // function testBurnBatch_RemovesBatch() public { /* 销毁逻辑后 */ }
    // function testOnlyAdmin_CanConfigure() public { /* 管理员配置后 */ }
}
