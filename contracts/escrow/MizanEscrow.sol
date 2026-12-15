// SPDX-License-Identifier: MIT
// ⚠️ UN-AUDITED EXAMPLE / PLACEHOLDER — DO NOT DEPLOY TO MAINNET.
// Escrow with dispute arbitration, timeout refund, pause, and UUPS upgradeability.
// The PLATFORM NEVER custodies user funds. Settlement currency (SDA / project
// token / fiat) pending official written confirmation — this example does not
// hardcode any currency assumption.

pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/PausableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/ReentrancyGuardUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";

contract MizanEscrowExample is Initializable, OwnableUpgradeable, PausableUpgradeable, ReentrancyGuardUpgradeable, AccessControlUpgradeable, UUPSUpgradeable {
    bytes32 public constant ARBITRATOR_ROLE = keccak256("ARBITRATOR_ROLE");
    uint256 public constant DEFAULT_TIMEOUT = 30 days;

    struct Deal {
        address buyer;
        address seller;
        uint256 amount;
        bool released;
        bool disputed;
        bool refunded;
        uint256 createdAt;
        uint256 timeoutAt;
        bool exists;
    }

    // Structured, declaration-only commercial parameters linked by dealId.
    // Supplied by the buyer, NOT verified on-chain: they exist for off-chain
    // indexing and for the arbitrator to consult alongside the off-chain contract.
    // No identity, goods or logistics plaintext is stored here — only hashes and
    // numbers. The contract still only moves Deal.amount (msg.value).
    struct DealTerms {
        bytes32 contractHash;      // hash of off-chain contract text (no PII, no full text)
        bytes32 verificationHash;  // hash of a third-party KYC/KYB credential (placeholder; no plaintext)
        uint256 totalAmount;       // declared contract total (informational; locked amount is Deal.amount)
        uint256 installmentIndex;  // which installment (1-based; 0 = single/unspecified)
        uint256 installmentCount;  // total installments (0 = single/unspecified)
        bool structured;           // true when structured terms were supplied at creation
    }

    mapping(uint256 => Deal) public deals;
    uint256 public nextDealId = 1;
    // Appended at the end of storage for UUPS layout safety.
    uint256 public defaultTimeout;
    // Appended AFTER defaultTimeout — never reorder existing storage variables.
    mapping(uint256 => DealTerms) public dealTerms;

    function getDeal(uint256 _dealId) external view returns (Deal memory) {
        return deals[_dealId];
    }

    event DealCreated(uint256 indexed dealId, address indexed buyer, address indexed seller, uint256 amount, uint256 timeoutAt);
    event DealTermsSet(uint256 indexed dealId, bytes32 contractHash, bytes32 verificationHash, uint256 totalAmount, uint256 installmentIndex, uint256 installmentCount);
    event DealReleased(uint256 indexed dealId, address indexed seller, uint256 amount);
    event DealDisputed(uint256 indexed dealId, address indexed initiator);
    event DealArbitrated(uint256 indexed dealId, address indexed arbitrator, bool buyerWins);
    event DealRefunded(uint256 indexed dealId, address indexed buyer, uint256 amount);
    event ArbitratorSet(address indexed arbitrator, bool enabled);
    event DefaultTimeoutUpdated(uint256 newTimeout);

    constructor() {
        _transferOwnership(msg.sender);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ARBITRATOR_ROLE, msg.sender);
        defaultTimeout = DEFAULT_TIMEOUT;
        // Lock the implementation: only the proxy's initialize() may set up storage.
        // Without this, anyone can call initialize() on the implementation and hijack admin.
        _disableInitializers();
    }

    function initialize() external initializer {
        __UUPSUpgradeable_init();
        __Ownable_init(msg.sender);
        __Pausable_init();
        __ReentrancyGuard_init();
        __AccessControl_init();
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ARBITRATOR_ROLE, msg.sender);
        defaultTimeout = DEFAULT_TIMEOUT;
        // Inline initializers only apply to the implementation's own storage;
        // the proxy starts from zero, so set them explicitly here.
        nextDealId = 1;
    }

    function createDeal(address _seller) external payable whenNotPaused nonReentrant returns (uint256 dealId) {
        dealId = _createDeal(_seller, defaultTimeout, false, bytes32(0), bytes32(0), 0, 0, 0);
    }

    // Structured entry point: same escrow mechanics, plus declaration-only terms
    // and a per-deal timeout (enables 预付/尾款拆单 & 3-month contract deadlines).
    // _timeout == 0 means "use defaultTimeout". Terms are NEVER verified on-chain —
    // they are metadata for indexing/arbitration; only msg.value is locked & moved.
    function createDealWithTerms(
        address _seller,
        uint256 _timeout,
        bytes32 _contractHash,
        bytes32 _verificationHash,
        uint256 _totalAmount,
        uint256 _installmentIndex,
        uint256 _installmentCount
    ) external payable whenNotPaused nonReentrant returns (uint256 dealId) {
        dealId = _createDeal(
            _seller,
            _timeout == 0 ? defaultTimeout : _timeout,
            true,
            _contractHash,
            _verificationHash,
            _totalAmount,
            _installmentIndex,
            _installmentCount
        );
    }

    function _createDeal(
        address _seller,
        uint256 _timeout,
        bool _structured,
        bytes32 _contractHash,
        bytes32 _verificationHash,
        uint256 _totalAmount,
        uint256 _installmentIndex,
        uint256 _installmentCount
    ) internal returns (uint256 dealId) {
        require(msg.value > 0, "zero amount");
        dealId = nextDealId++;
        deals[dealId] = Deal({
            buyer: msg.sender,
            seller: _seller,
            amount: msg.value,
            released: false,
            disputed: false,
            refunded: false,
            createdAt: block.timestamp,
            timeoutAt: block.timestamp + _timeout,
            exists: true
        });
        if (_structured) {
            dealTerms[dealId] = DealTerms({
                contractHash: _contractHash,
                verificationHash: _verificationHash,
                totalAmount: _totalAmount,
                installmentIndex: _installmentIndex,
                installmentCount: _installmentCount,
                structured: true
            });
            emit DealTermsSet(dealId, _contractHash, _verificationHash, _totalAmount, _installmentIndex, _installmentCount);
        }
        emit DealCreated(dealId, msg.sender, _seller, msg.value, deals[dealId].timeoutAt);
    }

    function getDealTerms(uint256 _dealId) external view returns (DealTerms memory) {
        return dealTerms[_dealId];
    }

    // Buyer releases funds to seller
    function release(uint256 _dealId) external whenNotPaused nonReentrant {
        Deal storage d = deals[_dealId];
        require(d.exists && !d.released && !d.disputed && !d.refunded, "invalid deal state");
        require(msg.sender == d.buyer, "only buyer");
        d.released = true;
        // Use call instead of transfer: contract wallets / multisigs need >2300 gas.
        (bool success, ) = payable(d.seller).call{value: d.amount}("");
        require(success, "ETH transfer failed");
        emit DealReleased(_dealId, d.seller, d.amount);
    }

    // Either party can raise a dispute before release/refund
    function dispute(uint256 _dealId) external whenNotPaused nonReentrant {
        Deal storage d = deals[_dealId];
        require(d.exists && !d.released && !d.refunded && !d.disputed, "invalid deal state");
        require(msg.sender == d.buyer || msg.sender == d.seller, "only parties");
        d.disputed = true;
        emit DealDisputed(_dealId, msg.sender);
    }

    // Arbitrator resolves dispute: buyerWins = true -> refund buyer; false -> release to seller
    function arbitrate(uint256 _dealId, bool _buyerWins) external whenNotPaused nonReentrant {
        require(hasRole(ARBITRATOR_ROLE, msg.sender), "not arbitrator");
        Deal storage d = deals[_dealId];
        require(d.exists && d.disputed && !d.released && !d.refunded, "not in dispute");
        d.disputed = false;
        if (_buyerWins) {
            d.refunded = true;
            (bool successBuyer, ) = payable(d.buyer).call{value: d.amount}("");
            require(successBuyer, "ETH transfer failed");
            emit DealRefunded(_dealId, d.buyer, d.amount);
        } else {
            d.released = true;
            (bool successSeller, ) = payable(d.seller).call{value: d.amount}("");
            require(successSeller, "ETH transfer failed");
            emit DealReleased(_dealId, d.seller, d.amount);
        }
        emit DealArbitrated(_dealId, msg.sender, _buyerWins);
    }

    // Buyer can claim timeout refund after timeoutAt if not released/disputed
    function timeoutRefund(uint256 _dealId) external whenNotPaused nonReentrant {
        Deal storage d = deals[_dealId];
        require(d.exists && !d.released && !d.disputed && !d.refunded, "invalid deal state");
        require(block.timestamp >= d.timeoutAt, "timeout not reached");
        require(msg.sender == d.buyer, "only buyer");
        d.refunded = true;
        (bool success, ) = payable(d.buyer).call{value: d.amount}("");
        require(success, "ETH transfer failed");
        emit DealRefunded(_dealId, d.buyer, d.amount);
    }

    // Admin functions
    function setArbitrator(address _arbitrator, bool _enabled) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (_enabled) {
            _grantRole(ARBITRATOR_ROLE, _arbitrator);
        } else {
            _revokeRole(ARBITRATOR_ROLE, _arbitrator);
        }
        emit ArbitratorSet(_arbitrator, _enabled);
    }

    function updateDefaultTimeout(uint256 _newTimeout) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(_newTimeout > 0, "timeout must be > 0");
        // Only affects deals created after this update; existing deals keep their timeoutAt.
        defaultTimeout = _newTimeout;
        emit DefaultTimeoutUpdated(_newTimeout);
    }

    // UUPS upgrade authorization
    function _authorizeUpgrade(address _newImplementation) internal override onlyRole(DEFAULT_ADMIN_ROLE) {}

    // Pausable functions (inherited)
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }
}
