// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract ERC20Memecoin is ERC20, ERC20Pausable, Ownable {
    bool public tradingEnabled = false;
    mapping(address => bool) public isExcluded;

    constructor(
        string memory name_,
        string memory symbol_,
        uint256 totalSupply_,
        address owner_
    ) ERC20(name_, symbol_) Ownable(owner_) {
        _mint(owner_, totalSupply_);
        isExcluded[owner_] = true;
    }

    function enableTrading() external onlyOwner { tradingEnabled = true; }
    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }
    function setExcluded(address a, bool v) external onlyOwner { isExcluded[a] = v; }

    function _update(address from, address to, uint256 value)
        internal
        override(ERC20, ERC20Pausable)
    {
        if (!tradingEnabled) {
            require(isExcluded[from] || isExcluded[to] || from == address(0), "Trading not enabled");
        }
        super._update(from, to, value);
    }
}