import { expect } from "chai";
import { network } from "hardhat";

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
});
