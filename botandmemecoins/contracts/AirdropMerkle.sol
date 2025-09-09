// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";

contract AirdropMerkle is Ownable {
    using SafeERC20 for IERC20;
    IERC20 public immutable token;
    bytes32 public merkleRoot;
    mapping(address => bool) public claimed;
    bool public claimOpen;
    // First-come-first-serve airdrop configuration
    uint256 public firstAmount; // amount per wallet
    uint256 public firstCap;    // max number of wallets
    uint256 public firstCount;  // number of wallets claimed so far

    event Claimed(address indexed account, uint256 amount);
    event RootUpdated(bytes32 root);
    event ClaimWindow(bool open);
    event FirstConfigured(uint256 amount, uint256 cap);

    constructor(IERC20 _token, address owner_) Ownable(owner_) {
        token = _token;
    }

    function setRoot(bytes32 root) external onlyOwner {
        merkleRoot = root;
        emit RootUpdated(root);
    }

    function toggleClaim(bool open) external onlyOwner {
        claimOpen = open;
        emit ClaimWindow(open);
    }

    // Configure first-come-first-serve airdrop
    function setFirstClaim(uint256 amount, uint256 cap) external onlyOwner {
        firstAmount = amount;
        firstCap = cap;
        emit FirstConfigured(amount, cap);
    }

    function rescue(address to, uint256 amount) external onlyOwner {
        token.safeTransfer(to, amount);
    }

    // First-come-first-serve claim: one-time per wallet, capped by firstCap
    function claimFirst() external {
        require(claimOpen, "Claim closed");
        require(!claimed[msg.sender], "Already claimed");
        require(firstAmount > 0 && firstCap > 0, "First claim disabled");
        require(firstCount < firstCap, "First cap reached");
        claimed[msg.sender] = true;
        unchecked { firstCount += 1; }
        token.safeTransfer(msg.sender, firstAmount);
        emit Claimed(msg.sender, firstAmount);
    }

    // Relayed first-come claim to a specific address; restricted to owner (backend relayer)
    function claimFirstFor(address to) external onlyOwner {
        require(claimOpen, "Claim closed");
        require(!claimed[to], "Already claimed");
        require(firstAmount > 0 && firstCap > 0, "First claim disabled");
        require(firstCount < firstCap, "First cap reached");
        claimed[to] = true;
        unchecked { firstCount += 1; }
        token.safeTransfer(to, firstAmount);
        emit Claimed(to, firstAmount);
    }

    function claim(uint256 amount, bytes32[] calldata proof) external {
        require(claimOpen, "Claim closed");
        require(!claimed[msg.sender], "Already claimed");
        bytes32 leaf = keccak256(bytes.concat(keccak256(abi.encode(msg.sender, amount))));
        require(MerkleProof.verify(proof, merkleRoot, leaf), "Invalid proof");
        claimed[msg.sender] = true;
        token.safeTransfer(msg.sender, amount);
        emit Claimed(msg.sender, amount);
    }

    // Relayed Merkle claim for a recipient; restricted to owner (backend relayer)
    function claimFor(address to, uint256 amount, bytes32[] calldata proof) external onlyOwner {
        require(claimOpen, "Claim closed");
        require(!claimed[to], "Already claimed");
        bytes32 leaf = keccak256(bytes.concat(keccak256(abi.encode(to, amount))));
        require(MerkleProof.verify(proof, merkleRoot, leaf), "Invalid proof");
        claimed[to] = true;
        token.safeTransfer(to, amount);
        emit Claimed(to, amount);
    }
}