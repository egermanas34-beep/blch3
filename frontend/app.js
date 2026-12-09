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
const sellerPanel = document.getElementById("sellerPanel");
const addProductForm = document.getElementById("addProductForm");

const transactionStatusElement = document.getElementById("transactionStatus");

const HARDHAT_CHAIN_ID = 31337n;

let currentAccount = null;
let provider = null;
let signer = null;
let marketplace = null;
let sellerAddress = null;
let transactionPending = false;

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
  sellerPanel.hidden = true;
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
  const contract = marketplace;
  const account = currentAccount;

  const isSeller = account.toLowerCase() === sellerAddress.toLowerCase();

  const pendingFunds = await contract.pendingWithdrawals(account);

  if (contract !== marketplace || account !== currentAccount) {
    return;
  }

  roleElement.textContent = isSeller ? "Seller" : "Buyer / Courier";

  sellerPanel.hidden = !isSeller;

  pendingFundsElement.textContent = ethers.formatEther(pendingFunds) + " ETH";
}
async function loadProducts() {
  const contract = marketplace;
  const isSeller =
    currentAccount?.toLowerCase() === sellerAddress?.toLowerCase() &&
    !!currentAccount;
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

    if (isSeller) {
      card.appendChild(createSellerControls(product));
    }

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
async function runTransaction(action) {
  if (transactionPending) {
    return false;
  }

  if (!marketplace || !currentAccount) {
    transactionStatusElement.textContent = "Please connect your wallet first.";
    return false;
  }

  const contract = marketplace;
  const account = currentAccount;

  try {
    transactionPending = true;

    const accounts = await window.ethereum.request({
      method: "eth_accounts",
    });

    const chainId = await window.ethereum.request({
      method: "eth_chainId",
    });

    if (
      BigInt(chainId) !== HARDHAT_CHAIN_ID ||
      accounts[0]?.toLowerCase() !== account.toLowerCase() ||
      contract !== marketplace
    ) {
      throw new Error("Wallet account or network has changed.");
    }

    transactionStatusElement.className = "pending";
    transactionStatusElement.textContent =
      "Please confirm the transaction in MetaMask...";

    const tx = await action(contract);

    transactionStatusElement.textContent =
      "Transaction submitted. Waiting for confirmation...";

    await tx.wait();

    transactionStatusElement.className = "active";
    transactionStatusElement.textContent =
      "Transaction completed successfully!";

    await updateWalletInfo();

    return true;
  } catch (error) {
    transactionStatusElement.className = "inactive";

    if (error.code === 4001 || error.code === "ACTION_REJECTED") {
      transactionStatusElement.textContent = "Transaction rejected by user.";
    } else {
      transactionStatusElement.textContent =
        error.reason || error.shortMessage || error.message;
    }

    return false;
  } finally {
    transactionPending = false;
  }
}
function parsePrice(value) {
  const price = ethers.parseEther(value.trim().replace(",", "."));

  if (price <= 0n) {
    throw new Error("Price must be greater than zero.");
  }

  return price;
}

function parseQuantity(value) {
  if (!/^[0-9]+$/.test(value.trim())) {
    throw new Error("Quantity must be a whole number.");
  }

  const quantity = BigInt(value);

  if (quantity <= 0n) {
    throw new Error("Quantity must be greater than zero.");
  }

  return quantity;
}
async function addProduct(event) {
  event.preventDefault();

  const name = document.getElementById("productName").value.trim();

  const priceInput = document.getElementById("productPrice").value;

  const stockInput = document.getElementById("productStock").value;

  const success = await runTransaction(async (contract) => {
    if (!name) {
      throw new Error("Product name cannot be empty.");
    }

    const price = parsePrice(priceInput);
    const stock = parseQuantity(stockInput);

    return contract.addProduct(name, price, stock);
  });

  if (success) {
    addProductForm.reset();
  }
}
async function updatePrice(productId, newPrice) {
  return runTransaction((contract) => {
    const price = parsePrice(newPrice);

    return contract.updatePrice(productId, price);
  });
}

async function restockProduct(productId, amount) {
  return runTransaction((contract) => {
    const quantity = parseQuantity(amount);

    return contract.restockProduct(productId, quantity);
  });
}

async function setProductActive(productId, active) {
  return runTransaction((contract) => {
    return contract.setProductActive(productId, active);
  });
}
function createSellerControls(product) {
  const controls = document.createElement("div");
  controls.className = "seller-controls";

  controls.innerHTML = `
        <form class="price-form">
            <label>New price (ETH)
                <input type="text" name="price"
                       inputmode="decimal" required>
            </label>
            <button type="submit">Update Price</button>
        </form>

        <form class="stock-form">
            <label>Additional stock
                <input type="number" name="stock"
                       min="1" step="1" required>
            </label>
            <button type="submit">Restock</button>
        </form>

        <button type="button" class="toggle-product">
            ${product.active ? "Deactivate" : "Activate"}
        </button>
    `;

  const priceForm = controls.querySelector(".price-form");
  const stockForm = controls.querySelector(".stock-form");
  const toggleButton = controls.querySelector(".toggle-product");

  priceForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const price = priceForm.elements.namedItem("price").value;

    await updatePrice(product.id, price);
  });

  stockForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const stock = stockForm.elements.namedItem("stock").value;

    await restockProduct(product.id, stock);
  });

  toggleButton.addEventListener("click", async () => {
    await setProductActive(product.id, !product.active);
  });

  return controls;
}
connectButton.addEventListener("click", connectWallet);
switchAccountButton.addEventListener("click", switchAccount);
addProductForm.addEventListener("submit", addProduct);
