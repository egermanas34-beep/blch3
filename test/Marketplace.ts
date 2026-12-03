import { expect } from "chai";
import { network } from "hardhat";

const OrderStatus = {
  Ordered: 0n,
  Confirmed: 1n,
  Shipped: 2n,
  Delivered: 3n,
  Completed: 4n,
  Cancelled: 5n,
  Refunded: 6n,
} as const;

const { ethers } = await network.create();

describe("Marketplace", function () {
  async function deployMarketplace() {
    const [seller, buyer, courier, outsider] = await ethers.getSigners();

    const marketplace = await ethers.deployContract("Marketplace");
    await marketplace.waitForDeployment();

    return { marketplace, seller, buyer, courier, outsider };
  }
  async function createOrder() {
    const context = await deployMarketplace();

    const { marketplace, buyer } = context;

    const price = ethers.parseEther("0.05");
    const quantity = 2n;
    const totalPrice = price * quantity;

    await marketplace.addProduct("Keyboard", price, 10n);

    await marketplace
      .connect(buyer)
      .placeOrder(1n, quantity, { value: totalPrice });

    return { ...context, price, quantity, totalPrice };
  }
  describe("Deployment", function () {
    it("Should set the correct seller", async function () {
      const { marketplace, seller } = await deployMarketplace();

      expect(await marketplace.seller()).to.equal(seller.address);
    });

    it("Should initialize product and order counts to zero", async function () {
      const { marketplace } = await deployMarketplace();

      expect(await marketplace.productCount()).to.equal(0n);
      expect(await marketplace.orderCount()).to.equal(0n);
    });

    it("Should initialize contract balance to zero", async function () {
      const { marketplace } = await deployMarketplace();

      const balance = await ethers.provider.getBalance(
        await marketplace.getAddress(),
      );

      expect(balance).to.equal(0n);
    });
  });
  describe("Product management", function () {
    it("Should allow the seller to add a product", async function () {
      const { marketplace } = await deployMarketplace();

      const price = ethers.parseEther("0.05");

      await (await marketplace.addProduct("Keyboard", price, 10n)).wait();

      const product = await marketplace.products(1n);

      expect(await marketplace.productCount()).to.equal(1n);
      expect(product.id).to.equal(1n);
      expect(product.name).to.equal("Keyboard");
      expect(product.price).to.equal(price);
      expect(product.stock).to.equal(10n);
      expect(product.active).to.equal(true);
    });
    it("Should prevent buyers from adding products", async function () {
      const { marketplace, buyer } = await deployMarketplace();

      const price = ethers.parseEther("0.05");

      await expect(
        marketplace.connect(buyer).addProduct("Keyboard", price, 10n),
      ).to.be.revertedWith("Only seller can perform this action");

      expect(await marketplace.productCount()).to.equal(0n);
    });
    it("Should reject an empty product name", async function () {
      const { marketplace } = await deployMarketplace();

      await expect(
        marketplace.addProduct("", ethers.parseEther("0.05"), 10n),
      ).to.be.revertedWith("Product name cannot be empty");
    });

    it("Should reject a product with zero price", async function () {
      const { marketplace } = await deployMarketplace();

      await expect(
        marketplace.addProduct("Keyboard", 0n, 10n),
      ).to.be.revertedWith("Product price must be greater than zero");
    });

    it("Should reject a product with zero stock", async function () {
      const { marketplace } = await deployMarketplace();

      await expect(
        marketplace.addProduct("Keyboard", ethers.parseEther("0.05"), 0n),
      ).to.be.revertedWith("Product stock must be greater than zero");
    });
    it("Should allow the seller to update a product price", async function () {
      const { marketplace } = await deployMarketplace();

      await marketplace.addProduct("Keyboard", ethers.parseEther("0.05"), 10n);

      const newPrice = ethers.parseEther("0.08");

      await marketplace.updatePrice(1n, newPrice);

      const product = await marketplace.products(1n);

      expect(product.price).to.equal(newPrice);
    });

    it("Should reject a zero product price update", async function () {
      const { marketplace } = await deployMarketplace();

      await marketplace.addProduct("Keyboard", ethers.parseEther("0.05"), 10n);

      await expect(marketplace.updatePrice(1n, 0n)).to.be.revertedWith(
        "New price must be greater than zero",
      );

      expect((await marketplace.products(1n)).price).to.equal(
        ethers.parseEther("0.05"),
      );
    });
    it("Should allow the seller to restock a product", async function () {
      const { marketplace } = await deployMarketplace();

      await marketplace.addProduct("Keyboard", ethers.parseEther("0.05"), 10n);

      await marketplace.restockProduct(1n, 5n);

      const product = await marketplace.products(1n);

      expect(product.stock).to.equal(15n);
    });

    it("Should allow the seller to deactivate a product", async function () {
      const { marketplace } = await deployMarketplace();

      await marketplace.addProduct("Keyboard", ethers.parseEther("0.05"), 10n);

      await marketplace.setProductActive(1n, false);

      expect((await marketplace.products(1n)).active).to.equal(false);
    });
    it("Should reject updates to a nonexistent product", async function () {
      const { marketplace } = await deployMarketplace();

      await expect(
        marketplace.updatePrice(1n, ethers.parseEther("0.08")),
      ).to.be.revertedWith("Product does not exist");
    });
  });
  describe("Order creation", function () {
    it("Should allow a buyer to place an order", async function () {
      const { marketplace, buyer, totalPrice } = await createOrder();

      const order = await marketplace.orders(1n);
      const product = await marketplace.products(1n);

      expect(await marketplace.orderCount()).to.equal(1n);
      expect(order.id).to.equal(1n);
      expect(order.productId).to.equal(1n);
      expect(order.buyer).to.equal(buyer.address);
      expect(order.quantity).to.equal(2n);
      expect(order.totalPrice).to.equal(totalPrice);
      expect(order.status).to.equal(OrderStatus.Ordered);
      expect(order.courier).to.equal(ethers.ZeroAddress);
      expect(order.deadline).to.equal(0n);
      expect(product.stock).to.equal(8n);

      const balance = await ethers.provider.getBalance(
        await marketplace.getAddress(),
      );

      expect(balance).to.equal(totalPrice);
    });

    it("Should reject an incorrect payment amount", async function () {
      const { marketplace, buyer } = await deployMarketplace();

      await marketplace.addProduct("Keyboard", ethers.parseEther("0.05"), 10n);

      await expect(
        marketplace
          .connect(buyer)
          .placeOrder(1n, 2n, { value: ethers.parseEther("0.01") }),
      ).to.be.revertedWith("Incorrect payment amount");

      expect(await marketplace.orderCount()).to.equal(0n);
      expect((await marketplace.products(1n)).stock).to.equal(10n);
      expect(
        await ethers.provider.getBalance(await marketplace.getAddress()),
      ).to.equal(0n);
    });

    it("Should reject an order with insufficient stock", async function () {
      const { marketplace, buyer } = await deployMarketplace();

      await marketplace.addProduct("Keyboard", ethers.parseEther("0.05"), 10n);

      await expect(
        marketplace
          .connect(buyer)
          .placeOrder(1n, 11n, { value: ethers.parseEther("0.55") }),
      ).to.be.revertedWith("Insufficient stock for the product");
    });

    it("Should reject orders for inactive products", async function () {
      const { marketplace, buyer } = await deployMarketplace();

      await marketplace.addProduct("Keyboard", ethers.parseEther("0.05"), 10n);

      await marketplace.setProductActive(1n, false);

      await expect(
        marketplace
          .connect(buyer)
          .placeOrder(1n, 1n, { value: ethers.parseEther("0.05") }),
      ).to.be.revertedWith("Product is not active");
    });

    it("Should prevent the seller from placing orders", async function () {
      const { marketplace } = await deployMarketplace();

      await marketplace.addProduct("Keyboard", ethers.parseEther("0.05"), 10n);

      await expect(
        marketplace.placeOrder(1n, 1n, { value: ethers.parseEther("0.05") }),
      ).to.be.revertedWith("Seller cannot place an order");
    });
  });
  describe("Order lifecycle", function () {
    it("Should complete the full order lifecycle", async function () {
      const { marketplace, seller, buyer, courier, totalPrice } =
        await createOrder();

      await marketplace.confirmOrder(1n);

      let order = await marketplace.orders(1n);

      expect(order.status).to.equal(OrderStatus.Confirmed);
      expect(order.deadline).to.be.greaterThan(0n);

      await marketplace.assignCourier(1n, courier.address);

      order = await marketplace.orders(1n);

      expect(order.status).to.equal(OrderStatus.Shipped);
      expect(order.courier).to.equal(courier.address);

      await marketplace.connect(courier).markDelivered(1n);

      expect((await marketplace.orders(1n)).status).to.equal(
        OrderStatus.Delivered,
      );

      expect(await marketplace.pendingWithdrawals(seller.address)).to.equal(0n);

      await marketplace.connect(buyer).confirmReceipt(1n);

      expect((await marketplace.orders(1n)).status).to.equal(
        OrderStatus.Completed,
      );

      expect(await marketplace.pendingWithdrawals(seller.address)).to.equal(
        totalPrice,
      );

      await marketplace.withdraw();

      expect(await marketplace.pendingWithdrawals(seller.address)).to.equal(0n);

      expect(
        await ethers.provider.getBalance(await marketplace.getAddress()),
      ).to.equal(0n);
    });
    it("Should prevent buyers from confirming orders", async function () {
      const { marketplace, buyer } = await createOrder();

      await expect(
        marketplace.connect(buyer).confirmOrder(1n),
      ).to.be.revertedWith("Only seller can perform this action");

      expect((await marketplace.orders(1n)).status).to.equal(
        OrderStatus.Ordered,
      );
    });

    it("Should reject invalid courier addresses", async function () {
      const { marketplace, buyer, seller } = await createOrder();

      await marketplace.confirmOrder(1n);

      await expect(
        marketplace.assignCourier(1n, ethers.ZeroAddress),
      ).to.be.revertedWith("Invalid courier address");

      await expect(
        marketplace.assignCourier(1n, seller.address),
      ).to.be.revertedWith("Seller cannot be courier");

      await expect(
        marketplace.assignCourier(1n, buyer.address),
      ).to.be.revertedWith("Buyer cannot be courier");

      expect((await marketplace.orders(1n)).status).to.equal(
        OrderStatus.Confirmed,
      );
    });

    it("Should prevent outsiders from marking orders as delivered", async function () {
      const { marketplace, courier, outsider } = await createOrder();

      await marketplace.confirmOrder(1n);
      await marketplace.assignCourier(1n, courier.address);

      await expect(
        marketplace.connect(outsider).markDelivered(1n),
      ).to.be.revertedWith("Only assigned courier can perform this action");

      expect((await marketplace.orders(1n)).status).to.equal(
        OrderStatus.Shipped,
      );
    });

    it("Should prevent buyers from confirming receipt too early", async function () {
      const { marketplace, buyer } = await createOrder();

      await expect(
        marketplace.connect(buyer).confirmReceipt(1n),
      ).to.be.revertedWith("Invalid order status");
    });
  });
  describe("Order cancellation", function () {
    it("Should allow buyers to cancel unconfirmed orders", async function () {
      const { marketplace, buyer, seller, totalPrice } = await createOrder();

      await marketplace.connect(buyer).cancelOrder(1n);

      expect((await marketplace.orders(1n)).status).to.equal(
        OrderStatus.Cancelled,
      );

      expect((await marketplace.products(1n)).stock).to.equal(10n);

      expect(await marketplace.pendingWithdrawals(buyer.address)).to.equal(
        totalPrice,
      );

      expect(await marketplace.pendingWithdrawals(seller.address)).to.equal(0n);

      await marketplace.connect(buyer).withdraw();

      expect(await marketplace.pendingWithdrawals(buyer.address)).to.equal(0n);

      expect(
        await ethers.provider.getBalance(await marketplace.getAddress()),
      ).to.equal(0n);
    });

    it("Should prevent cancellation of confirmed orders", async function () {
      const { marketplace, buyer } = await createOrder();

      await marketplace.confirmOrder(1n);

      await expect(
        marketplace.connect(buyer).cancelOrder(1n),
      ).to.be.revertedWith("Invalid order status");

      expect((await marketplace.orders(1n)).status).to.equal(
        OrderStatus.Confirmed,
      );

      expect((await marketplace.products(1n)).stock).to.equal(8n);

      expect(await marketplace.pendingWithdrawals(buyer.address)).to.equal(0n);
    });
  });
  describe("Delivery deadlines", function () {
    it("Should reject refunds before the delivery deadline", async function () {
      const { marketplace, buyer } = await createOrder();

      await marketplace.confirmOrder(1n);

      await expect(
        marketplace.connect(buyer).refundExpiredOrder(1n),
      ).to.be.revertedWith("Delivery deadline has not expired");
    });

    it("Should refund expired confirmed orders and restore stock", async function () {
      const { marketplace, buyer, totalPrice } = await createOrder();

      await marketplace.confirmOrder(1n);

      await ethers.provider.send("evm_increaseTime", [7 * 24 * 60 * 60 + 1]);
      await ethers.provider.send("evm_mine", []);

      await marketplace.connect(buyer).refundExpiredOrder(1n);

      expect((await marketplace.orders(1n)).status).to.equal(
        OrderStatus.Refunded,
      );

      expect((await marketplace.products(1n)).stock).to.equal(10n);

      expect(await marketplace.pendingWithdrawals(buyer.address)).to.equal(
        totalPrice,
      );
    });

    it("Should refund expired shipped orders without restoring stock", async function () {
      const { marketplace, buyer, courier, totalPrice } = await createOrder();

      await marketplace.confirmOrder(1n);
      await marketplace.assignCourier(1n, courier.address);

      await ethers.provider.send("evm_increaseTime", [7 * 24 * 60 * 60 + 1]);
      await ethers.provider.send("evm_mine", []);

      await expect(
        marketplace.connect(courier).markDelivered(1n),
      ).to.be.revertedWith("Delivery deadline exceeded");

      await marketplace.connect(buyer).refundExpiredOrder(1n);

      expect((await marketplace.orders(1n)).status).to.equal(
        OrderStatus.Refunded,
      );

      expect((await marketplace.products(1n)).stock).to.equal(8n);

      expect(await marketplace.pendingWithdrawals(buyer.address)).to.equal(
        totalPrice,
      );
    });
  });
  describe("Withdrawals", function () {
    it("Should prevent unauthorized withdrawals", async function () {
      const { marketplace, buyer, seller, outsider, totalPrice } =
        await createOrder();

      await marketplace.connect(buyer).cancelOrder(1n);

      await expect(marketplace.connect(outsider).withdraw()).to.be.revertedWith(
        "No funds available to withdraw",
      );

      await expect(marketplace.connect(seller).withdraw()).to.be.revertedWith(
        "No funds available to withdraw",
      );

      expect(await marketplace.pendingWithdrawals(buyer.address)).to.equal(
        totalPrice,
      );
    });

    it("Should prevent duplicate payments and withdrawals", async function () {
      const { marketplace, seller, buyer, courier, totalPrice } =
        await createOrder();

      await marketplace.confirmOrder(1n);
      await marketplace.assignCourier(1n, courier.address);
      await marketplace.connect(courier).markDelivered(1n);
      await marketplace.connect(buyer).confirmReceipt(1n);

      await expect(
        marketplace.connect(buyer).confirmReceipt(1n),
      ).to.be.revertedWith("Invalid order status");

      expect(await marketplace.pendingWithdrawals(seller.address)).to.equal(
        totalPrice,
      );

      await marketplace.withdraw();

      await expect(marketplace.withdraw()).to.be.revertedWith(
        "No funds available to withdraw",
      );

      expect(await marketplace.pendingWithdrawals(seller.address)).to.equal(0n);

      expect(
        await ethers.provider.getBalance(await marketplace.getAddress()),
      ).to.equal(0n);
    });
  });
  describe("Multiple orders", function () {
    it("Should manage multiple independent orders", async function () {
      const { marketplace, seller, buyer, courier, outsider } =
        await deployMarketplace();

      const keyboardPrice = ethers.parseEther("0.05");
      const mousePrice = ethers.parseEther("0.03");

      await marketplace.addProduct("Keyboard", keyboardPrice, 10n);
      await marketplace.addProduct("Mouse", mousePrice, 20n);

      await marketplace
        .connect(buyer)
        .placeOrder(1n, 2n, { value: keyboardPrice * 2n });

      await marketplace
        .connect(outsider)
        .placeOrder(2n, 3n, { value: mousePrice * 3n });

      expect(await marketplace.productCount()).to.equal(2n);
      expect(await marketplace.orderCount()).to.equal(2n);

      expect((await marketplace.products(1n)).stock).to.equal(8n);
      expect((await marketplace.products(2n)).stock).to.equal(17n);

      await marketplace.updatePrice(1n, ethers.parseEther("0.08"));

      expect((await marketplace.orders(1n)).totalPrice).to.equal(
        keyboardPrice * 2n,
      );

      await marketplace.connect(buyer).cancelOrder(1n);

      expect((await marketplace.products(1n)).stock).to.equal(10n);

      expect((await marketplace.orders(2n)).status).to.equal(
        OrderStatus.Ordered,
      );

      await marketplace.confirmOrder(2n);
      await marketplace.assignCourier(2n, courier.address);
      await marketplace.connect(courier).markDelivered(2n);
      await marketplace.connect(outsider).confirmReceipt(2n);

      expect(await marketplace.pendingWithdrawals(buyer.address)).to.equal(
        keyboardPrice * 2n,
      );

      expect(await marketplace.pendingWithdrawals(seller.address)).to.equal(
        mousePrice * 3n,
      );

      await marketplace.withdraw();

      expect(
        await ethers.provider.getBalance(await marketplace.getAddress()),
      ).to.equal(keyboardPrice * 2n);

      await marketplace.connect(buyer).withdraw();

      expect(
        await ethers.provider.getBalance(await marketplace.getAddress()),
      ).to.equal(0n);

      expect((await marketplace.orders(1n)).status).to.equal(
        OrderStatus.Cancelled,
      );

      expect((await marketplace.orders(2n)).status).to.equal(
        OrderStatus.Completed,
      );
    });
  });
});
