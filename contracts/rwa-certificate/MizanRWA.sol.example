// SPDX-License-Identifier: MIT
// ⚠️ UN-AUDITED EXAMPLE / PLACEHOLDER — DO NOT DEPLOY TO MAINNET.
// RWA batch certificate with transfer/burn, pause, and UUPS upgradeability.
// PII stays off-chain; only inspection hashes stored on-chain.

pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/PausableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/token/ERC721/ERC721Upgradeable.sol";

contract MizanRWAExample is Initializable, OwnableUpgradeable, PausableUpgradeable, AccessControlUpgradeable, ERC721Upgradeable, UUPSUpgradeable {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    // Bound batch operations so a single tx cannot be pushed past the block gas limit.
    uint256 public constant MAX_BATCH_SIZE = 100;

    struct Batch {
        bytes32 inspectionHash; // hash of off-chain inspection report
        address producer;
        uint256 createdAt;
        bool exists;
    }

    mapping(uint256 => Batch) public batches;
    uint256 public nextBatchId = 1;
    mapping(uint256 => address) public batchOwner; // tokenId -> owner

    event BatchMinted(uint256 indexed batchId, address indexed producer, bytes32 inspectionHash);
    event BatchTransferred(uint256 indexed batchId, address indexed from, address indexed to);
    event BatchBurned(uint256 indexed batchId, address indexed burner);

    constructor() {
        _transferOwnership(msg.sender);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        // Lock the implementation: only the proxy's initialize() may set up storage.
        _disableInitializers();
    }

    function initialize() external initializer {
        __UUPSUpgradeable_init();
        __Ownable_init(msg.sender);
        __Pausable_init();
        __AccessControl_init();
        __ERC721_init("Mizan RWA Certificate", "MIZAN-RWA");
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        // Inline initializers only apply to the implementation's own storage;
        // the proxy starts from zero, so set them explicitly here.
        nextBatchId = 1;
    }

    function supportsInterface(bytes4 interfaceId) public view virtual override(AccessControlUpgradeable, ERC721Upgradeable) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

    // Mint a new batch certificate (only MINTER_ROLE)
    function mintBatch(bytes32 _inspectionHash) external onlyRole(MINTER_ROLE) whenNotPaused returns (uint256 batchId) {
        batchId = nextBatchId++;
        batches[batchId] = Batch({
            inspectionHash: _inspectionHash,
            producer: msg.sender,
            createdAt: block.timestamp,
            exists: true
        });
        batchOwner[batchId] = msg.sender;
        _safeMint(msg.sender, batchId);
        emit BatchMinted(batchId, msg.sender, _inspectionHash);
    }

    // Transfer batch ownership (ERC721 transfer)
    function transferBatch(uint256 _batchId, address _to) external whenNotPaused {
        require(batches[_batchId].exists, "no such batch");
        require(_to != address(0), "zero address");
        address currentOwner = batchOwner[_batchId];
        require(msg.sender == currentOwner || isApprovedForAll(currentOwner, msg.sender) || getApproved(_batchId) == msg.sender, "not owner or approved");
        batchOwner[_batchId] = _to;
        _transfer(currentOwner, _to, _batchId);
        emit BatchTransferred(_batchId, currentOwner, _to);
    }

    // Batch transfer multiple tokens
    function transferBatch(address _from, address _to, uint256[] calldata _batchIds) external whenNotPaused {
        require(_batchIds.length > 0 && _batchIds.length <= MAX_BATCH_SIZE, "invalid batch size");
        for (uint i = 0; i < _batchIds.length; i++) {
            uint256 batchId = _batchIds[i];
            require(batches[batchId].exists, "no such batch");
            require(batchOwner[batchId] == _from, "not owner");
            require(_to != address(0), "zero address");
            batchOwner[batchId] = _to;
            _transfer(_from, _to, batchId);
            emit BatchTransferred(batchId, _from, _to);
        }
    }

    // Burn a batch certificate (only owner or admin)
    function burnBatch(uint256 _batchId) external whenNotPaused {
        require(batches[_batchId].exists, "no such batch");
        address owner = batchOwner[_batchId];
        require(msg.sender == owner || hasRole(DEFAULT_ADMIN_ROLE, msg.sender), "not owner or admin");
        batches[_batchId].exists = false;
        batchOwner[_batchId] = address(0);
        _burn(_batchId);
        emit BatchBurned(_batchId, msg.sender);
    }

    // Batch burn multiple tokens
    function burnBatch(uint256[] calldata _batchIds) external whenNotPaused {
        require(_batchIds.length > 0 && _batchIds.length <= MAX_BATCH_SIZE, "invalid batch size");
        for (uint i = 0; i < _batchIds.length; i++) {
            uint256 batchId = _batchIds[i];
            require(batches[batchId].exists, "no such batch");
            address owner = batchOwner[batchId];
            require(msg.sender == owner || hasRole(DEFAULT_ADMIN_ROLE, msg.sender), "not owner or admin");
            batches[batchId].exists = false;
            batchOwner[batchId] = address(0);
            _burn(batchId);
            emit BatchBurned(batchId, msg.sender);
        }
    }

    function getBatch(uint256 _batchId) external view returns (Batch memory) {
        require(batches[_batchId].exists, "no such batch");
        return batches[_batchId];
    }

    function ownerOfBatch(uint256 _batchId) external view returns (address) {
        require(batches[_batchId].exists, "no such batch");
        return batchOwner[_batchId];
    }

    // UUPS upgrade authorization
    function _authorizeUpgrade(address _newImplementation) internal override onlyRole(DEFAULT_ADMIN_ROLE) {}

    // Pausable functions
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    // Single source of truth: every ownership change (mint / transfer /
    // safeTransfer / standard ERC721 transferFrom / burn) flows through _update.
    // Keeping batchOwner in sync here closes the bypass where a plain
    // ERC721 transferFrom moved the NFT but left batchOwner stale.
    function _update(address to, uint256 tokenId, address auth) internal override whenNotPaused returns (address) {
        address previousOwner = super._update(to, tokenId, auth);
        if (to == address(0)) {
            // Burn: clear the mirror and mark the batch non-existent.
            batchOwner[tokenId] = address(0);
            batches[tokenId].exists = false;
        } else {
            // Mint (previousOwner == 0) or transfer: mirror the ERC721 owner.
            batchOwner[tokenId] = to;
        }
        return previousOwner;
    }
}
