import { network } from "hardhat";
import { readFile } from "node:fs/promises";

const { ethers } = await network.create();
const [seller] = await ethers.getSigners();

const contractData = JSON.parse(
  await readFile("frontend/contract.json", "utf8"),
);

const marketplace = new ethers.Contract(
  contractData.address,
  contractData.abi,
  seller,
);

const tx = await marketplace.updatePrice(1n, ethers.parseEther("0.08"));

await tx.wait();

console.log("Keyboard price changed to 0.08 ETH");
