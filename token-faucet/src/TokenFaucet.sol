// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

error CooldownNotElapsed(uint256 retryInSeconds);
error MaxSupplyExceeded(uint256 requested, uint256 available);

contract TokenFaucet is ERC20, Ownable {
    uint256 public constant MAX_SUPPLY = 10_000_000 * 10 ** 18;
    uint256 public constant REQUEST_AMOUNT = 100 * 10 ** 18;
    uint256 public constant COOLDOWN = 24 hours;

    mapping(address => uint256) public lastRequestAt;

    constructor() ERC20("TokenFaucet", "TFCT") Ownable(msg.sender) {
        _mint(msg.sender, 1_000_000 * 10 ** 18); // seed liquidity
    }

    function mint(address to, uint256 amount) external onlyOwner {
        uint256 available = MAX_SUPPLY - totalSupply();
        if (amount > available) {
            revert MaxSupplyExceeded(amount, available);
        }
        _mint(to, amount);
    }

    function requestToken() external {
        uint256 last = lastRequestAt[msg.sender];
        if (last != 0 && block.timestamp < last + COOLDOWN) {
            uint256 retryIn = (last + COOLDOWN) - block.timestamp;
            revert CooldownNotElapsed(retryIn);
        }

        uint256 available = MAX_SUPPLY - totalSupply();
        if (REQUEST_AMOUNT > available) {
            revert MaxSupplyExceeded(REQUEST_AMOUNT, available);
        }

        lastRequestAt[msg.sender] = block.timestamp;
        _mint(msg.sender, REQUEST_AMOUNT);
    }

    function nextRequestTime(address user) external view returns (uint256) {
        uint256 last = lastRequestAt[user];
        if (last == 0 || block.timestamp >= last + COOLDOWN) {
            return 0;
        }
        return (last + COOLDOWN) - block.timestamp;
    }

    function isRequestAvailable(address user) external view returns (bool) {
        return block.timestamp >= lastRequestAt[user] + COOLDOWN;
    }
}
