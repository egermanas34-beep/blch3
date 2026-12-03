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
        uint256 stock;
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
    event ProductPriceUpdated(uint256 indexed productId, uint256 oldPrice, uint256 newPrice);
    event ProductRestocked(uint256 indexed productId, uint256 addedStock, uint256 newStock);
    constructor() {
        seller = msg.sender;
    }
    modifier onlySeller() {
        require(msg.sender == seller, "Only seller can perform this action");
        _;
    }
    modifier productExists(uint256 productId) {
        require(productId > 0 && productId <= productCount, "Product does not exist");
        _;
    }
    function addProduct( string memory name, uint256 price, uint256 stock) external onlySeller{
        require(bytes(name).length > 0, "Product name cannot be empty");
        require(price > 0, "Product price must be greater than zero");
        require(stock > 0, "Product stock must be greater than zero");
        productCount++;
        products[productCount] = Product({
            id: productCount,
            name: name,
            price: price,
            stock: stock,
            active: true
        });
        emit ProductAdded(productCount, name, price, stock);
    }
    function updatePrice(uint256 productId, uint256 newPrice) external onlySeller productExists(productId)
    {
        require(newPrice > 0, "New price must be greater than zero");
        uint256 oldPrice = products[productId].price;
        products[productId].price = newPrice;
        emit ProductPriceUpdated(productId, oldPrice, newPrice);
    }
    function restockProduct(uint256 productId, uint256 amount) external onlySeller productExists(productId)
    {
        require(amount > 0, "Amount must be greater than zero");
        products[productId].stock += amount;
        emit ProductRestocked(productId, amount, products[productId].stock);
    }
}