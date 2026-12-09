import { network } from "hardhat";
import { writeFile, copyFile } from "node:fs/promises";

const { ethers } = await network.create();

const [seller, buyer, courier] = await ethers.getSigners();

console.log("Deploying Marketplace contract...");

const marketplace = await ethers.deployContract("Marketplace");

await marketplace.waitForDeployment();

console.log("Marketplace deployed successfully!");
console.log("Contract address:", await marketplace.getAddress());
console.log("Seller address:", seller.address);
console.log("Buyer address:", buyer.address);
console.log("Courier address:", courier.address);

console.log("\nAdding initial products...");

await (
  await marketplace.addProduct("Keyboard", ethers.parseEther("0.05"), 10n)
).wait();

await (
  await marketplace.addProduct("Mouse", ethers.parseEther("0.03"), 20n)
).wait();

await (
  await marketplace.addProduct("Monitor", ethers.parseEther("0.2"), 5n)
).wait();

console.log("Initial products added successfully!");
console.log("Total products:", (await marketplace.productCount()).toString());

const contractData = {
  address: await marketplace.getAddress(),
  abi: JSON.parse(marketplace.interface.formatJson()),
};

await writeFile(
  "frontend/contract.json",
  JSON.stringify(contractData, null, 2),
);

await copyFile(
  "node_modules/ethers/dist/ethers.umd.min.js",
  "frontend/ethers.umd.min.js",
);

console.log("Frontend configuration saved successfully!");
