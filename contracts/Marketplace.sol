// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract Marketplace {
    address public seller;
    enum OrderStatus {
        Ordered,
        Confirmed,
        Shipped,
        Delivered,
        Completed,
        Cancelled,
        Refunded
    }
    struct Product {
        uint256 id;
        string name;
        uint256 price;
        uint256 quantity;
        bool active;
    }
    struct Order {
        uint256 id;
        uint256 productId;
        address buyer;
        address courier;
        uint256 quantity;
        uint256 totalPrice;
        uint256 deadline;
        OrderStatus status;
    }
    mapping(uint256 => Product) public products;
    mapping(uint256 => Order) public orders;
    uint256 public productCount;
    uint256 public orderCount;
    event ProductAdded(uint256 indexed productId, string name, uint256 price, uint256 stock);
    constructor() {
        seller = msg.sender;
    }
    modifier onlySeller() {
        require(msg.sender == seller, "Only seller can perform this action");
        _;
    }
}