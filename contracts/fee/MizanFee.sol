// SPDX-License-Identifier: MIT
// ⚠️ UN-AUDITED EXAMPLE / PLACEHOLDER — DO NOT DEPLOY TO MAINNET.
// Service fee: NOMINAL FLAT amount per named service (never a percentage of value).
// Riba invariant: fee MUST NOT scale with (amount occupied × time).
// Performance linkage: fees are RESERVED in-contract and released only after a
//   named DELIVERY_CONFIRMER_ROLE marks delivery with an evidence hash; otherwise
//   the payer can reclaim after the deadline. This is SERVICE-FEE escrow ONLY —
//   deal value is NEVER held by this contract, and never shares a pool with fees.
// Governed by 48-hour timelock; pause circuit breaker; UUPS upgradeable.

pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/PausableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/ReentrancyGuardUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";

contract MizanFeeExample is Initializable, OwnableUpgradeable, PausableUpgradeable, ReentrancyGuardUpgradeable, AccessControlUpgradeable, UUPSUpgradeable {
    bytes32 public constant FEE_MANAGER_ROLE = keccak256("FEE_MANAGER_ROLE");
    bytes32 public constant DELIVERY_CONFIRMER_ROLE = keccak256("DELIVERY_CONFIRMER_ROLE");
    bytes32 public constant FEE_ARBITRATOR_ROLE = keccak256("FEE_ARBITRATOR_ROLE");
    uint256 public constant MIN_TIMELOCK_DELAY = 48 hours;
    uint256 public constant DELIVERY_DISPUTE_WINDOW = 48 hours;

    enum Service { InspectionOnChain, BatchMint, PriorityListing, DisputeArbitration, SettlementChannel }

    enum ReceiptState { AwaitingDelivery, Delivered, Settled, Refunded, Disputed }

    struct ServiceReceipt {
        address payer;
        Service service;
        uint256 amount;
        bytes32 serviceRef;      // off-chain service reference / hash; no PII
        bytes32 evidenceHash;    // delivery evidence supplied by confirmer
        bytes32 reasonHash;      // payer's rejection reason; hash only
        uint256 createdAt;
        uint256 deliveryDeadline;
        uint256 deliveredAt;     // 0 = not marked delivered
        ReceiptState state;
    }

    mapping(Service => uint256) public flatFee;
    address public treasury;
    address public timelock;

    event FeePaid(address indexed payer, Service service, uint256 amount); // kept for existing front-end listeners
    event FeeScheduled(Service indexed service, uint256 newFee, uint256 executionTime);
    event FeeExecuted(Service indexed service, uint256 newFee);
    event FeeCancelled(Service indexed service);
    event TreasuryUpdated(address indexed oldTreasury, address indexed newTreasury);
    event TimelockUpdated(address indexed oldTimelock, address indexed newTimelock);

    event ServiceFeeReserved(uint256 indexed receiptId, address indexed payer, Service service, uint256 amount, bytes32 serviceRef, uint256 deliveryDeadline);
    event ServiceDelivered(uint256 indexed receiptId, address indexed confirmer, bytes32 evidenceHash, uint256 deliveredAt);
    event ServiceFeeSettled(uint256 indexed receiptId, address indexed treasury, uint256 amount);
    event ServiceFeeRefunded(uint256 indexed receiptId, address indexed payer, uint256 amount);
    event DeliveryRejected(uint256 indexed receiptId, address indexed payer, bytes32 reasonHash);
    event DeliveryDisputeResolved(uint256 indexed receiptId, address indexed arbitrator, bool providerWins);
    event DefaultDeliveryDeadlineUpdated(uint256 oldDeadline, uint256 newDeadline);

    struct PendingFeeChange {
        uint256 newFee;
        uint256 executionTime;
        bool exists;
    }

    mapping(Service => PendingFeeChange) public pendingChanges;

    // ===== UUPS APPENDED STORAGE — NEVER reorder or insert above this line =====
    uint256 public defaultDeliveryDeadline;
    uint256 private _receiptIdCounter;
    mapping(uint256 => ServiceReceipt) public receipts;

    constructor(address _treasury) {
        _transferOwnership(msg.sender);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(FEE_MANAGER_ROLE, msg.sender);
        _grantRole(DELIVERY_CONFIRMER_ROLE, msg.sender);
        _grantRole(FEE_ARBITRATOR_ROLE, msg.sender);
        treasury = _treasury;
        defaultDeliveryDeadline = 7 days;
        flatFee[Service.InspectionOnChain] = 0.001 ether;
        flatFee[Service.BatchMint] = 0.001 ether;
        flatFee[Service.PriorityListing] = 0.002 ether;
        flatFee[Service.DisputeArbitration] = 0.003 ether;
        flatFee[Service.SettlementChannel] = 0.001 ether;
        // Lock the implementation: only the proxy's initialize() may set up storage.
        _disableInitializers();
    }

    function initialize(address _treasury) external initializer {
        __UUPSUpgradeable_init();
        __Ownable_init(msg.sender);
        __Pausable_init();
        __ReentrancyGuard_init();
        __AccessControl_init();
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(FEE_MANAGER_ROLE, msg.sender);
        _grantRole(DELIVERY_CONFIRMER_ROLE, msg.sender);
        _grantRole(FEE_ARBITRATOR_ROLE, msg.sender);
        treasury = _treasury;
        defaultDeliveryDeadline = 7 days;
        flatFee[Service.InspectionOnChain] = 0.001 ether;
        flatFee[Service.BatchMint] = 0.001 ether;
        flatFee[Service.PriorityListing] = 0.002 ether;
        flatFee[Service.DisputeArbitration] = 0.003 ether;
        flatFee[Service.SettlementChannel] = 0.001 ether;
    }

    // ---------------------------------------------------------------------
    // Service fee reservation -> delivery -> settlement
    // ---------------------------------------------------------------------

    // Reserve the exact nominal fee for a named service. Money stays in this
    // contract until delivery is confirmed or the deadline passes.
    // Signature is unchanged from the previous direct-payment version.
    function pay(Service _service) external payable whenNotPaused nonReentrant returns (uint256) {
        return _reserve(_service, bytes32(0), block.timestamp + defaultDeliveryDeadline);
    }

    // Same as pay(), with an off-chain service reference and a custom deadline.
    function payForService(Service _service, bytes32 _serviceRef, uint256 _deliveryDeadline) external payable whenNotPaused nonReentrant returns (uint256) {
        require(_deliveryDeadline > block.timestamp, "deadline must be future");
        return _reserve(_service, _serviceRef, _deliveryDeadline);
    }

    function _reserve(Service _service, bytes32 _serviceRef, uint256 _deliveryDeadline) internal returns (uint256) {
        uint256 fee = flatFee[_service];
        require(fee > 0, "unknown service");
        require(msg.value == fee, "exact flat fee required");

        uint256 receiptId = ++_receiptIdCounter;
        receipts[receiptId] = ServiceReceipt({
            payer: msg.sender,
            service: _service,
            amount: fee,
            serviceRef: _serviceRef,
            evidenceHash: bytes32(0),
            reasonHash: bytes32(0),
            createdAt: block.timestamp,
            deliveryDeadline: _deliveryDeadline,
            deliveredAt: 0,
            state: ReceiptState.AwaitingDelivery
        });

        emit FeePaid(msg.sender, _service, fee);
        emit ServiceFeeReserved(receiptId, msg.sender, _service, fee, _serviceRef, _deliveryDeadline);
        return receiptId;
    }

    // A named role confirms that the off-chain service was rendered, attaching
    // a hash of the evidence. This is human attestation, NOT machine proof.
    function markDelivered(uint256 _receiptId, bytes32 _evidenceHash) external onlyRole(DELIVERY_CONFIRMER_ROLE) whenNotPaused {
        ServiceReceipt storage r = receipts[_receiptId];
        require(r.state == ReceiptState.AwaitingDelivery, "not awaiting delivery");
        require(block.timestamp <= r.deliveryDeadline, "delivery deadline passed");
        require(_evidenceHash != bytes32(0), "evidence required");
        r.deliveredAt = block.timestamp;
        r.evidenceHash = _evidenceHash;
        r.state = ReceiptState.Delivered;
        emit ServiceDelivered(_receiptId, msg.sender, _evidenceHash, r.deliveredAt);
    }

    // Release to treasury only after delivery AND the 48h rejection window.
    // Without the window check, rejectDelivery() would be meaningless.
    function settleServiceFee(uint256 _receiptId) external whenNotPaused nonReentrant {
        ServiceReceipt storage r = receipts[_receiptId];
        require(r.state == ReceiptState.Delivered, "not delivered");
        require(block.timestamp >= r.deliveredAt + DELIVERY_DISPUTE_WINDOW, "dispute window active");
        r.state = ReceiptState.Settled;
        (bool ok, ) = payable(treasury).call{value: r.amount}("");
        require(ok, "ETH transfer failed");
        emit ServiceFeeSettled(_receiptId, treasury, r.amount);
    }

    // Payer reclaims if the service was never confirmed by the deadline.
    // Deliberately NOT whenNotPaused: a pause must never lock the payer's money.
    function refundIfUndelivered(uint256 _receiptId) external nonReentrant {
        ServiceReceipt storage r = receipts[_receiptId];
        require(r.state == ReceiptState.AwaitingDelivery, "not awaiting delivery");
        require(msg.sender == r.payer, "only payer");
        require(block.timestamp > r.deliveryDeadline, "deadline not reached");
        r.state = ReceiptState.Refunded;
        (bool ok, ) = payable(r.payer).call{value: r.amount}("");
        require(ok, "ETH transfer failed");
        emit ServiceFeeRefunded(_receiptId, r.payer, r.amount);
    }

    // Payer rejects a marked delivery within the window; arbitrator decides.
    // Also NOT whenNotPaused, for the same reason as refunds.
    function rejectDelivery(uint256 _receiptId, bytes32 _reasonHash) external {
        ServiceReceipt storage r = receipts[_receiptId];
        require(r.state == ReceiptState.Delivered, "not delivered");
        require(msg.sender == r.payer, "only payer");
        require(block.timestamp < r.deliveredAt + DELIVERY_DISPUTE_WINDOW, "dispute window closed");
        require(_reasonHash != bytes32(0), "reason required");
        r.reasonHash = _reasonHash;
        r.state = ReceiptState.Disputed;
        emit DeliveryRejected(_receiptId, r.payer, _reasonHash);
    }

    // Final execution: pay the provider or refund the payer. No pause guard.
    function resolveDeliveryDispute(uint256 _receiptId, bool _providerWins) external onlyRole(FEE_ARBITRATOR_ROLE) nonReentrant {
        ServiceReceipt storage r = receipts[_receiptId];
        require(r.state == ReceiptState.Disputed, "not disputed");
        if (_providerWins) {
            r.state = ReceiptState.Settled;
            (bool ok, ) = payable(treasury).call{value: r.amount}("");
            require(ok, "ETH transfer failed");
            emit ServiceFeeSettled(_receiptId, treasury, r.amount);
        } else {
            r.state = ReceiptState.Refunded;
            (bool ok, ) = payable(r.payer).call{value: r.amount}("");
            require(ok, "ETH transfer failed");
            emit ServiceFeeRefunded(_receiptId, r.payer, r.amount);
        }
        emit DeliveryDisputeResolved(_receiptId, msg.sender, _providerWins);
    }

    function getReceipt(uint256 _receiptId) external view returns (
        address payer,
        Service service,
        uint256 amount,
        bytes32 serviceRef,
        bytes32 evidenceHash,
        bytes32 reasonHash,
        uint256 createdAt,
        uint256 deliveryDeadline,
        uint256 deliveredAt,
        ReceiptState state
    ) {
        ServiceReceipt memory r = receipts[_receiptId];
        return (r.payer, r.service, r.amount, r.serviceRef, r.evidenceHash, r.reasonHash,
                r.createdAt, r.deliveryDeadline, r.deliveredAt, r.state);
    }

    function nextReceiptId() external view returns (uint256) {
        return _receiptIdCounter + 1;
    }

    function setDefaultDeliveryDeadline(uint256 _deadline) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(_deadline >= 1 hours, "deadline too short");
        uint256 old = defaultDeliveryDeadline;
        defaultDeliveryDeadline = _deadline;
        emit DefaultDeliveryDeadlineUpdated(old, _deadline);
    }

    // ---------------------------------------------------------------------
    // Governance (unchanged)
    // ---------------------------------------------------------------------

    // Schedule a fee change (only FEE_MANAGER_ROLE) — executes after 48h timelock
    function scheduleFeeChange(Service _service, uint256 _newFee) external onlyRole(FEE_MANAGER_ROLE) whenNotPaused {
        require(_newFee > 0, "fee must be > 0");
        require(!pendingChanges[_service].exists, "change already pending");
        pendingChanges[_service] = PendingFeeChange({
            newFee: _newFee,
            executionTime: block.timestamp + MIN_TIMELOCK_DELAY,
            exists: true
        });
        emit FeeScheduled(_service, _newFee, pendingChanges[_service].executionTime);
    }

    // Execute scheduled fee change after timelock delay
    function executeFeeChange(Service _service) external whenNotPaused {
        PendingFeeChange storage pc = pendingChanges[_service];
        require(pc.exists, "no pending change");
        require(block.timestamp >= pc.executionTime, "timelock not expired");
        flatFee[_service] = pc.newFee;
        pc.exists = false;
        emit FeeExecuted(_service, pc.newFee);
    }

    // Cancel pending fee change
    function cancelFeeChange(Service _service) external onlyRole(FEE_MANAGER_ROLE) {
        PendingFeeChange storage pc = pendingChanges[_service];
        require(pc.exists, "no pending change");
        pc.exists = false;
        emit FeeCancelled(_service);
    }

    // Update treasury (admin only)
    function updateTreasury(address _newTreasury) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(_newTreasury != address(0), "zero address");
        address oldTreasury = treasury;
        treasury = _newTreasury;
        emit TreasuryUpdated(oldTreasury, _newTreasury);
    }

    // Point at an external TimelockController / governance address (admin only).
    // The contract's own 48h delay still applies to scheduled fee changes.
    function setTimelock(address _newTimelock) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(_newTimelock != address(0), "zero address");
        address oldTimelock = timelock;
        timelock = _newTimelock;
        emit TimelockUpdated(oldTimelock, _newTimelock);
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

    // View helper
    function getPendingFeeChange(Service _service) external view returns (uint256 newFee, uint256 executionTime, bool exists) {
        PendingFeeChange memory pc = pendingChanges[_service];
        return (pc.newFee, pc.executionTime, pc.exists);
    }
}
