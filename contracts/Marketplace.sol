// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract Marketplace {
    address public  immutable seller; // The address of the seller (contract owner)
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
    } //product struct to hold product details
    struct Order {
        uint256 id;
        uint256 productId;
        address buyer;
        address courier;
        uint256 quantity;
        uint256 totalPrice;
        uint256 deadline;
        OrderStatus status;
    } //order struct to hold order details
    
    
    /// Mappings
    mapping(uint256 => Product) public products; // mapping to hold products with productId as key
    mapping(uint256 => Order) public orders; // mapping to hold orders with orderId as key
    mapping(address => uint256) public pendingWithdrawals; // mapping to hold pending withdrawals for buyers and couriers
    
    /// Variables
    uint256 public productCount; // mapping to hold the total number of products
    uint256 public orderCount; // mapping to hold the total number of orders
    uint256 public constant DELIVERY_PERIOD = 7 days; // constant to define the delivery period for an order
   
   /// Events
    event ProductAdded(uint256 indexed productId, string name, uint256 price, uint256 stock); // Event emitted when a new product is added
    event ProductPriceUpdated(uint256 indexed productId, uint256 oldPrice, uint256 newPrice); // Event emitted when a product price is updated
    event ProductRestocked(uint256 indexed productId, uint256 addedStock, uint256 newStock); // Event emitted when a product is restocked
    event OrderPlaced(uint256 indexed orderId, uint256 indexed productId, address indexed buyer, uint256 quantity, uint256 totalPrice); // Event emitted when a new order is placed
    event ProductStatusUpdated(uint256 indexed productId, bool active); // Event emitted when a product status is updated
    event OrderConfirmed(uint256 indexed orderId, uint256 deadline); // Event emitted when an order is confirmed by the seller
    event CourierAssigned(uint256 indexed orderId, address indexed courier); // Event emitted when a courier is assigned to an order by the seller
    event OrderDelivered(uint256 indexed orderId, address indexed courier); // Event emitted when an order is delivered by the courier
    event ReceiptConfirmed(uint256 indexed orderId, address indexed buyer, uint256 totalPrice); // Event emitted when a receipt is confirmed for an order 
    event OrderCancelled(uint256 indexed orderId, address indexed buyer,uint256 refundAmount );// Event emitted when an order is cancelled by the buyer
    event OrderRefunded(uint256 indexed orderId,address indexed buyer,uint256 refundAmount); // Event emitted when an order is refunded to buyer when the seller fails to confirm the order within the deadline
    event FundsWithdrawn(address indexed recipient, uint256 amount );// Event emitted when funds are withdrawn by the seller, buyer or courier
    
    /// Constructor
    constructor() {
        seller = msg.sender;
    } // Constructor to set the seller as the contract deployer
   
    /// Modifiers
    modifier onlySeller() {
        require(msg.sender == seller, "Only seller can perform this action");
        _;
    } // Modifier to restrict access to only the seller
    modifier productExists(uint256 productId) {
        require(productId > 0 && productId <= productCount, "Product does not exist");
        _;
    } // Modifier to check if a product exists
    modifier orderExists(uint256 orderId) {
        require(orderId > 0 && orderId <= orderCount, "Order does not exist");
        _;
    } // Modifier to check if an order exists   
    modifier onlyBuyer(uint256 orderId) {
    require(
        msg.sender == orders[orderId].buyer,
        "Only order buyer can perform this action");
        _;
    }// Modifier to restrict access to only the buyer of an order
    modifier onlyCourier(uint256 orderId) {
    require(
        msg.sender == orders[orderId].courier,
        "Only assigned courier can perform this action");
        _;
    }// Modifier to restrict access to only the assigned courier of an order
    modifier inStatus(uint256 orderId, OrderStatus expectedStatus) {
    require(
        orders[orderId].status == expectedStatus,
        "Invalid order status");
        _;
    }// Modifier to check if an order is in the expected status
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
    } // Function to add a new product to the marketplace
    function updatePrice(uint256 productId, uint256 newPrice) external onlySeller productExists(productId)
    {
        require(newPrice > 0, "New price must be greater than zero");
        uint256 oldPrice = products[productId].price;
        products[productId].price = newPrice;
        emit ProductPriceUpdated(productId, oldPrice, newPrice);
    } // Function to update the price of an existing product
    function restockProduct(uint256 productId, uint256 amount) external onlySeller productExists(productId)
    {
        require(amount > 0, "Amount must be greater than zero");
        products[productId].stock += amount;
        emit ProductRestocked(productId, amount, products[productId].stock);
    } // Function to restock an existing product
    function placeOrder(uint256 productId, uint256 quantity) external payable productExists(productId)
    { 
        require(msg.sender != seller, "Seller cannot place an order");
        require(quantity > 0, "Quantity must be greater than zero");
        Product storage product = products[productId];
        require(product.active, "Product is not active");
        require(product.stock >= quantity, "Insufficient stock for the product");
        uint256 totalPrice = product.price * quantity;
        require(msg.value == totalPrice, "Incorrect payment amount");   
        product.stock -= quantity;
        orderCount++;
        orders[orderCount] = Order({
            id: orderCount,
            productId: productId,
            buyer: msg.sender,
            courier: address(0),
            quantity: quantity,
            totalPrice: totalPrice,
            deadline: 0,
            status: OrderStatus.Ordered
        });
        emit OrderPlaced(orderCount, productId, msg.sender, quantity, totalPrice);
    } // Function to place a new order for a product
    function setProductActive(uint256 productId, bool active) external onlySeller productExists(productId) {
        products[productId].active = active;
        emit ProductStatusUpdated(productId, active);
    } // Function to set the active status of a product
    function confirmOrder(uint256 orderId) external onlySeller orderExists(orderId) inStatus(orderId, OrderStatus.Ordered)
    {
        Order storage order = orders[orderId];
        order.status = OrderStatus.Confirmed;
        order.deadline = block.timestamp + DELIVERY_PERIOD;
        emit OrderConfirmed(orderId, order.deadline);
    } // Function to confirm an order by the seller
    function assignCourier(uint256 orderId,address courier)external onlySeller orderExists(orderId) inStatus(orderId, OrderStatus.Confirmed)
    {
        Order storage order = orders[orderId];

        require(courier != address(0), "Invalid courier address");
        require(courier != seller, "Seller cannot be courier");
        require(courier != order.buyer, "Buyer cannot be courier");
        require(block.timestamp <= order.deadline, "Deadline exceeded");

        order.courier = courier;
        order.status = OrderStatus.Shipped;

        emit CourierAssigned(orderId, courier);
    } // Function to assign a courier to an order by the seller
    function markDelivered(uint256 orderId)external orderExists(orderId) onlyCourier(orderId) inStatus(orderId, OrderStatus.Shipped)
    {
     Order storage order = orders[orderId];

        require(block.timestamp <= order.deadline,"Delivery deadline exceeded");

     order.status = OrderStatus.Delivered;

     emit OrderDelivered(orderId, msg.sender);
    } // Function to mark an order as delivered by the assigned courier
    function confirmReceipt(uint256 orderId)external orderExists(orderId) onlyBuyer(orderId) inStatus(orderId, OrderStatus.Delivered)
    {
        Order storage order = orders[orderId];

        order.status = OrderStatus.Completed;
        pendingWithdrawals[seller] += order.totalPrice;

        emit ReceiptConfirmed(orderId, msg.sender, order.totalPrice);
    } // Function to confirm receipt of an order by the buyer
    function cancelOrder(uint256 orderId)external orderExists(orderId) onlyBuyer(orderId) inStatus(orderId, OrderStatus.Ordered)
    {
        Order storage order = orders[orderId];

        order.status = OrderStatus.Cancelled;
        products[order.productId].stock += order.quantity;
        pendingWithdrawals[order.buyer] += order.totalPrice;

        emit OrderCancelled(orderId, msg.sender, order.totalPrice);
    } // Function to cancel an order by the buyer
    function refundExpiredOrder(uint256 orderId)external orderExists(orderId) onlyBuyer(orderId)
    {
        Order storage order = orders[orderId];

        require(order.status == OrderStatus.Confirmed ||order.status == OrderStatus.Shipped, "Order cannot be refunded");
        require(block.timestamp > order.deadline,"Delivery deadline has not expired");

        if (order.status == OrderStatus.Confirmed) 
        {
            products[order.productId].stock += order.quantity;
        }

        order.status = OrderStatus.Refunded;
        pendingWithdrawals[order.buyer] += order.totalPrice;

        emit OrderRefunded(orderId, msg.sender, order.totalPrice);
    } // Function to refund an order if the seller fails to confirm or ship the order within the deadline
    function withdraw() external 
    {
        uint256 amount = pendingWithdrawals[msg.sender];

        require(amount > 0, "No funds available to withdraw");

        pendingWithdrawals[msg.sender] = 0;

        (bool success, ) = payable(msg.sender).call{value: amount}("");

        require(success, "Withdrawal failed");

        emit FundsWithdrawn(msg.sender, amount);
    } // Function to withdraw pending funds for the seller, buyer or courier
}
