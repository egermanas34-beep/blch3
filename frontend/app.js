const connectButton = document.getElementById("connectWallet");
const accountElement = document.getElementById("account");
const networkElement = document.getElementById("network");
const balanceElement = document.getElementById("balance");
const statusElement = document.getElementById("status");
const roleElement = document.getElementById("role");
const contractAddressElement = document.getElementById("contractAddress");
const pendingFundsElement = document.getElementById("pendingFunds");
const productsElement = document.getElementById("products");
const ordersElement = document.getElementById("orders");
const switchAccountButton = document.getElementById("switchAccount");

const HARDHAT_CHAIN_ID = 31337n;

let currentAccount = null;
let provider = null;
let signer = null;
let marketplace = null;
let sellerAddress = null;

async function connectWallet() {
  if (!window.ethereum) {
    statusElement.textContent = "MetaMask is not installed!";
    return;
  }

  try {
    connectButton.disabled = true;

    await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    await updateWalletInfo();
  } catch (error) {
    statusElement.textContent =
      error.code === 4001
        ? "Connection rejected by user."
        : "Connection failed: " + error.message;
  } finally {
    connectButton.disabled = false;
  }
}

async function updateWalletInfo() {
  marketplace = null;
  provider = null;
  signer = null;
  sellerAddress = null;

  roleElement.textContent = "-";
  contractAddressElement.textContent = "-";
  pendingFundsElement.textContent = "-";
  productsElement.replaceChildren();
  ordersElement.replaceChildren();
  currentAccount = null;
  accountElement.textContent = "Not connected";
  balanceElement.textContent = "-";
  networkElement.textContent = "Unknown";
  connectButton.textContent = "Connect Wallet";
  switchAccountButton.hidden = true;

  try {
    const accounts = await window.ethereum.request({
      method: "eth_accounts",
    });

    const chainId = await window.ethereum.request({
      method: "eth_chainId",
    });

    const isHardhat = BigInt(chainId) === HARDHAT_CHAIN_ID;

    networkElement.textContent = isHardhat
      ? "Hardhat Local Network"
      : "Unsupported network (" + BigInt(chainId) + ")";

    if (accounts.length === 0) {
      statusElement.textContent = "Please connect your wallet.";
      return;
    }

    currentAccount = accounts[0];
    accountElement.textContent = currentAccount;
    connectButton.textContent = "Wallet Connected";
    switchAccountButton.hidden = false;
    if (!isHardhat) {
      statusElement.textContent = "Please switch to Hardhat Local Network.";
      return;
    }

    const balance = await window.ethereum.request({
      method: "eth_getBalance",
      params: [currentAccount, "latest"],
    });

    balanceElement.textContent = formatBalance(balance) + " ETH";

    await initializeContract();

    statusElement.textContent =
      "Wallet and Marketplace connected successfully!";
  } catch (error) {
    statusElement.textContent =
      "Failed to load wallet information: " + error.message;
  }
}
async function initializeContract() {
  const response = await fetch("contract.json", {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Contract configuration not found.");
  }

  const contractData = await response.json();

  provider = new ethers.BrowserProvider(window.ethereum);
  signer = await provider.getSigner(currentAccount);

  const code = await provider.getCode(contractData.address);

  if (code === "0x") {
    throw new Error("Contract is not deployed on this network.");
  }

  marketplace = new ethers.Contract(
    contractData.address,
    contractData.abi,
    signer,
  );

  sellerAddress = await marketplace.seller();

  contractAddressElement.textContent = contractData.address;

  await loadAccountDetails();
  await loadProducts();
}
function formatBalance(balance) {
  const wei = BigInt(balance);
  const unit = 10n ** 18n;
  const whole = wei / unit;
  const fraction = (wei % unit).toString().padStart(18, "0").slice(0, 6);

  return whole.toString() + "." + fraction;
}

if (window.ethereum) {
  window.ethereum.on("accountsChanged", updateWalletInfo);
  window.ethereum.on("chainChanged", updateWalletInfo);

  updateWalletInfo();
}
async function loadAccountDetails() {
  const isSeller = currentAccount.toLowerCase() === sellerAddress.toLowerCase();

  roleElement.textContent = isSeller ? "Seller" : "Buyer / Courier";

  const pendingFunds = await marketplace.pendingWithdrawals(currentAccount);

  pendingFundsElement.textContent = ethers.formatEther(pendingFunds) + " ETH";
}
async function loadProducts() {
  const contract = marketplace;
  const fragment = document.createDocumentFragment();

  const productCount = await contract.productCount();

  if (productCount === 0n) {
    fragment.append("No products available.");
  }

  for (let id = 1n; id <= productCount; id++) {
    const product = await contract.products(id);

    const card = document.createElement("article");
    card.className = "product-card";

    const title = document.createElement("h3");
    title.textContent = product.name;

    const details = document.createElement("div");

    details.innerHTML = `
            <p>Product ID: ${product.id}</p>
            <p>Price: ${ethers.formatEther(product.price)} ETH</p>
            <p>Stock: ${product.stock} units</p>
            <p class="${product.active ? "active" : "inactive"}">
                ${product.active ? "Available" : "Inactive"}
            </p>
        `;

    card.append(title, details);
    fragment.appendChild(card);
  }

  if (contract !== marketplace) {
    return;
  }

  productsElement.replaceChildren(fragment);
}
async function switchAccount() {
  if (!window.ethereum) {
    statusElement.textContent = "MetaMask is not installed!";
    return;
  }

  try {
    switchAccountButton.disabled = true;

    await window.ethereum.request({
      method: "wallet_requestPermissions",
      params: [{ eth_accounts: {} }],
    });

    await updateWalletInfo();
  } catch (error) {
    statusElement.textContent =
      error.code === 4001
        ? "Account selection cancelled."
        : "Account switching failed: " + error.message;
  } finally {
    switchAccountButton.disabled = false;
  }
}
connectButton.addEventListener("click", connectWallet);
switchAccountButton.addEventListener("click", switchAccount);
