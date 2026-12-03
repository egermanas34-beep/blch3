import { network } from "hardhat";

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
