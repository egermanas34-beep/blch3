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
  });
});
