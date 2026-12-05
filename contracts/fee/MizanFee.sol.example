// SPDX-License-Identifier: MIT
// ⚠️ UN-AUDITED EXAMPLE / PLACEHOLDER — DO NOT DEPLOY TO MAINNET.
// Service fee: FLAT, transparent, charged per named service.
// Riba invariant: fee MUST NOT scale with (amount occupied × time).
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
    uint256 public constant MIN_TIMELOCK_DELAY = 48 hours;

    enum Service { InspectionOnChain, BatchMint, PriorityListing, DisputeArbitration, SettlementChannel }

    mapping(Service => uint256) public flatFee;
    address public treasury;
    address public timelock;

    event FeePaid(address indexed payer, Service service, uint256 amount);
    event FeeScheduled(Service indexed service, uint256 newFee, uint256 executionTime);
    event FeeExecuted(Service indexed service, uint256 newFee);
    event FeeCancelled(Service indexed service);
    event TreasuryUpdated(address indexed oldTreasury, address indexed newTreasury);
    event TimelockUpdated(address indexed oldTimelock, address indexed newTimelock);

    struct PendingFeeChange {
        uint256 newFee;
        uint256 executionTime;
        bool exists;
    }

    mapping(Service => PendingFeeChange) public pendingChanges;

    constructor(address _treasury) {
        _transferOwnership(msg.sender);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(FEE_MANAGER_ROLE, msg.sender);
        treasury = _treasury;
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
        treasury = _treasury;
        flatFee[Service.InspectionOnChain] = 0.001 ether;
        flatFee[Service.BatchMint] = 0.001 ether;
        flatFee[Service.PriorityListing] = 0.002 ether;
        flatFee[Service.DisputeArbitration] = 0.003 ether;
        flatFee[Service.SettlementChannel] = 0.001 ether;
    }

    // Pay exact flat fee for a service
    function pay(Service _service) external payable whenNotPaused nonReentrant {
        uint256 fee = flatFee[_service];
        require(fee > 0, "unknown service");
        require(msg.value == fee, "exact flat fee required");
        // Use call instead of transfer: contract wallets / multisigs need >2300 gas.
        (bool success, ) = payable(treasury).call{value: fee}("");
        require(success, "ETH transfer failed");
        emit FeePaid(msg.sender, _service, fee);
    }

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
