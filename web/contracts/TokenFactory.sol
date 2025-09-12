// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @notice 普通 ERC20
contract CustomToken is ERC20, Ownable {
    constructor(
        string memory name_,
        string memory symbol_,
        uint256 initialSupply,
        address owner_
    ) ERC20(name_, symbol_) Ownable(owner_) {
        _mint(owner_, initialSupply * 10 ** decimals());
    }
}

/// @notice Bonding Curve ERC20
contract BondingCurveToken is ERC20, Ownable {
    uint256 public basePrice; // 单位: wei
    uint256 public k;         // 单位: wei

    event Bought(address indexed buyer, uint256 amount, uint256 cost);
    event Sold(address indexed seller, uint256 amount, uint256 refund);

    constructor(
        string memory name_,
        string memory symbol_,
        address owner_,
        uint256 _basePrice,
        uint256 _k
    ) ERC20(name_, symbol_) Ownable(owner_) {
        basePrice = _basePrice;
        k = _k;
    }

    /// @notice 价格计算：线性 + 斜率，带 18 位精度归一化
    function getPrice(uint256 amount) public view returns (uint256) {
        uint256 supply = totalSupply();
        uint256 linear = (basePrice * amount) / 1e18;
        uint256 slope = (k * (supply * amount + (amount * (amount - 1)) / 2)) / 1e18;
        return linear + slope;
    }

    function buy(uint256 amount) external payable {
        uint256 cost = getPrice(amount);
        require(msg.value >= cost, "Not enough ETH");

        _mint(msg.sender, amount * 10 ** decimals());
        emit Bought(msg.sender, amount, cost);

        if (msg.value > cost) {
            (bool ok, ) = payable(msg.sender).call{value: msg.value - cost}("");
            require(ok, "Refund failed");
        }
    }

    function sell(uint256 amount) external {
        uint256 tokenAmount = amount * 10 ** decimals();
        require(balanceOf(msg.sender) >= tokenAmount, "Not enough tokens");

        uint256 supply = totalSupply() / 1e18; // 转成整数个数
        uint256 endSupply = supply - amount;

        uint256 startPrice = basePrice * supply + (k * supply * (supply - 1)) / 2;
        uint256 endPrice = basePrice * endSupply + (k * endSupply * (endSupply - 1)) / 2;

        uint256 refund = startPrice - endPrice;

        _burn(msg.sender, tokenAmount);
        emit Sold(msg.sender, amount, refund);

        (bool ok, ) = payable(msg.sender).call{value: refund}("");
        require(ok, "Refund failed");
    }
}

/// @notice 工厂合约
contract TokenFactory is Ownable {
    event TokenCreated(address tokenAddress, string name, string symbol, uint256 supply, string tokenType);

    constructor(address initialOwner) Ownable(initialOwner) {}

    /// 创建普通 ERC20
    function createStandardToken(
        string memory name,
        string memory symbol,
        uint256 supply
    ) external returns (address) {
        CustomToken token = new CustomToken(name, symbol, supply, msg.sender);
        emit TokenCreated(address(token), name, symbol, supply, "ERC20");
        return address(token);
    }

    /// 创建 Bonding Curve Token
    function createBondingCurveToken(
        string memory name,
        string memory symbol,
        uint256 basePrice,
        uint256 k
    ) external returns (address) {
        BondingCurveToken token = new BondingCurveToken(name, symbol, msg.sender, basePrice, k);
        emit TokenCreated(address(token), name, symbol, 0, "BondingCurve");
        return address(token);
    }
}
