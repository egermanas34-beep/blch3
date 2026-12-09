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
const withdrawButton = document.getElementById("withdrawFunds");
const transactionStatusElement = document.getElementById("transactionStatus");
const productCountSummary = document.getElementById("productCountSummary");
const orderCountSummary = document.getElementById("orderCountSummary");

const HARDHAT_CHAIN_ID = 31337n;
const OrderStatus = {
  Ordered: 0n,
  Confirmed: 1n,
  Shipped: 2n,
  Delivered: 3n,
  Completed: 4n,
  Cancelled: 5n,
  Refunded: 6n,
};

const ORDER_STATUS_NAMES = [
  "Ordered",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Completed",
  "Cancelled",
  "Refunded",
];
let currentAccount = null;
let provider = null;
let signer = null;
let marketplace = null;
let sellerAddress = null;
let transactionPending = false;
let walletRefreshId = 0;
let walletLoading = false;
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
  const refreshId = ++walletRefreshId;
  walletLoading = true;

  withdrawButton.hidden = true;
  sellerPanel.hidden = true;

  marketplace = null;
  provider = null;
  signer = null;
  sellerAddress = null;
  currentAccount = null;

  roleElement.textContent = "-";
  contractAddressElement.textContent = "-";
  pendingFundsElement.textContent = "-";

  productsElement.replaceChildren();
  ordersElement.replaceChildren();

  accountElement.textContent = "Not connected";
  balanceElement.textContent = "-";
  networkElement.textContent = "Unknown";
  connectButton.textContent = "Connect Wallet";
  switchAccountButton.hidden = true;

  productCountSummary.textContent = "0 products";
  orderCountSummary.textContent = "0 visible orders";

  statusElement.textContent = "Loading wallet information...";

  try {
    const accounts = await window.ethereum.request({
      method: "eth_accounts",
    });

    const chainId = await window.ethereum.request({
      method: "eth_chainId",
    });

    if (refreshId !== walletRefreshId) {
      return;
    }

    const isHardhat = BigInt(chainId) === HARDHAT_CHAIN_ID;

    networkElement.textContent = isHardhat
      ? "Hardhat Local Network"
      : "Unsupported network (" + BigInt(chainId) + ")";

    if (accounts.length === 0) {
      statusElement.textContent = "Please connect your wallet.";
      return;
    }

    const account = accounts[0];

    currentAccount = account;
    accountElement.textContent = account;
    connectButton.textContent = "Wallet Connected";
    switchAccountButton.hidden = false;

    if (!isHardhat) {
      statusElement.textContent = "Please switch to Hardhat Local Network.";
      return;
    }

    const balance = await window.ethereum.request({
      method: "eth_getBalance",
      params: [account, "latest"],
    });

    if (refreshId !== walletRefreshId) {
      return;
    }

    balanceElement.textContent = formatBalance(balance) + " ETH";

    await initializeContract(refreshId, account);

    if (refreshId !== walletRefreshId) {
      return;
    }

    statusElement.textContent =
      "Wallet and Marketplace connected successfully!";
  } catch (error) {
    if (refreshId === walletRefreshId) {
      statusElement.textContent =
        "Failed to load wallet information: " + error.message;
    }
  } finally {
    if (refreshId === walletRefreshId) {
      walletLoading = false;
    }
  }
}
async function initializeContract(refreshId, account) {
  const response = await fetch("contract.json", {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Contract configuration not found.");
  }

  const contractData = await response.json();

  const localProvider = new ethers.BrowserProvider(window.ethereum);

  const localSigner = await localProvider.getSigner(account);

  const code = await localProvider.getCode(contractData.address);

  if (code === "0x") {
    throw new Error("Contract is not deployed on this network.");
  }

  const localContract = new ethers.Contract(
    contractData.address,
    contractData.abi,
    localSigner,
  );

  const localSeller = await localContract.seller();

  if (refreshId !== walletRefreshId) {
    return;
  }

  provider = localProvider;
  signer = localSigner;
  marketplace = localContract;
  sellerAddress = localSeller;

  contractAddressElement.textContent = contractData.address;

  await loadAccountDetails(refreshId);

  if (refreshId !== walletRefreshId) return;

  await loadProducts(refreshId);

  if (refreshId !== walletRefreshId) return;

  await loadOrders(refreshId);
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
async function loadAccountDetails(refreshId) {
  const contract = marketplace;
  const account = currentAccount;

  const isSeller = account.toLowerCase() === sellerAddress.toLowerCase();

  const pendingFunds = await contract.pendingWithdrawals(account);

  if (
    refreshId !== walletRefreshId ||
    contract !== marketplace ||
    account !== currentAccount
  ) {
    return;
  }

  roleElement.textContent = isSeller ? "Seller" : "Buyer / Courier";

  sellerPanel.hidden = !isSeller;

  pendingFundsElement.textContent = ethers.formatEther(pendingFunds) + " ETH";
  withdrawButton.hidden = pendingFunds === 0n;
}
function shortenAddress(address) {
  if (!address || address === ethers.ZeroAddress) {
    return "Not assigned";
  }

  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function formatDeadline(timestamp) {
  if (timestamp === 0n) {
    return "Not assigned";
  }

  return new Date(Number(timestamp) * 1000).toLocaleString();
}

function getStatusMeta(status) {
  switch (Number(status)) {
    case 0:
      return { text: "Ordered", className: "status-ordered" };
    case 1:
      return { text: "Confirmed", className: "status-confirmed" };
    case 2:
      return { text: "Shipped", className: "status-shipped" };
    case 3:
      return { text: "Delivered", className: "status-delivered" };
    case 4:
      return { text: "Completed", className: "status-completed" };
    case 5:
      return { text: "Cancelled", className: "status-cancelled" };
    case 6:
      return { text: "Refunded", className: "status-refunded" };
    default:
      return { text: "Unknown", className: "status-inactive" };
  }
}
async function loadProducts(refreshId) {
  const contract = marketplace;
  const fragment = document.createDocumentFragment();

  const isSeller =
    currentAccount?.toLowerCase() === sellerAddress?.toLowerCase() &&
    !!currentAccount;

  const productCount = await contract.productCount();

  if (productCount === 0n) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No products available.";
    fragment.appendChild(empty);
  }

  for (let id = 1n; id <= productCount; id++) {
    const product = await contract.products(id);

    const card = document.createElement("article");
    card.className = "product-card";

    const top = document.createElement("div");
    top.className = "card-top";

    const title = document.createElement("h3");
    title.textContent = product.name;

    const status = document.createElement("span");
    status.className = `status-badge ${
      product.active ? "status-available" : "status-inactive"
    }`;
    status.textContent = product.active ? "Available" : "Inactive";

    top.append(title, status);

    const metrics = document.createElement("div");
    metrics.className = "metric-grid";
    metrics.innerHTML = `
            <div class="metric-box">
                <span class="metric-label">Price</span>
                <strong>${ethers.formatEther(product.price)} ETH</strong>
            </div>
            <div class="metric-box">
                <span class="metric-label">Stock</span>
                <strong>${product.stock} units</strong>
            </div>
        `;

    const details = document.createElement("div");
    details.className = "product-details";
    details.innerHTML = `
            <p><strong>Product ID:</strong> <span class="product-id">#${product.id}</span></p>
        `;

    card.append(top, metrics, details);

    if (isSeller) {
      card.appendChild(createSellerControls(product));
    } else {
      card.appendChild(createBuyerControls(product));
    }

    fragment.appendChild(card);
  }

  if (refreshId !== walletRefreshId || contract !== marketplace) {
    return;
  }

  productCountSummary.textContent = `${productCount.toString()} products`;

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
  if (walletLoading) {
    transactionStatusElement.textContent =
      "Please wait until wallet information is loaded.";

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

    const receipt = await tx.wait();

    const gasUsed = receipt.gasUsed;
    const gasPrice = receipt.gasPrice;
    const transactionFee = gasUsed * gasPrice;

    const transactionDetails = {
      transactionHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      sender: receipt.from,
      gasUsed: gasUsed.toString(),
      effectiveGasPriceWei: gasPrice.toString(),
      effectiveGasPriceGwei: ethers.formatUnits(gasPrice, "gwei"),
      transactionFeeWei: transactionFee.toString(),
      transactionFeeETH: ethers.formatEther(transactionFee),
      transactionValueETH: ethers.formatEther(tx.value),
    };

    console.table(transactionDetails);

    transactionStatusElement.className = "active";

    transactionStatusElement.textContent =
      "Transaction completed successfully!\n" +
      "Transaction hash: " +
      receipt.hash +
      "\n" +
      "Sender: " +
      receipt.from +
      "\n" +
      "Block: " +
      receipt.blockNumber +
      "\n" +
      "Gas used: " +
      gasUsed.toString() +
      "\n" +
      "Effective gas price: " +
      ethers.formatUnits(gasPrice, "gwei") +
      " Gwei\n" +
      "Transaction fee: " +
      ethers.formatEther(transactionFee) +
      " ETH\n" +
      "Transaction value: " +
      ethers.formatEther(tx.value) +
      " ETH";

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
    if (error.code === "PRICE_CHANGED" && contract === marketplace) {
      await updateWalletInfo();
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
async function placeOrder(productId, quantityInput, expectedPrice) {
  return runTransaction(async (contract) => {
    const quantity = parseQuantity(quantityInput);
    const product = await contract.products(productId);

    if (contract !== marketplace) {
      throw new Error("Wallet account or network has changed.");
    }

    if (product.price !== expectedPrice) {
      const error = new Error(
        "Product price has changed from " +
          ethers.formatEther(expectedPrice) +
          " ETH to " +
          ethers.formatEther(product.price) +
          " ETH. Please review the new price.",
      );

      error.code = "PRICE_CHANGED";
      throw error;
    }

    if (!product.active) {
      throw new Error("Product is not active.");
    }

    if (quantity > product.stock) {
      throw new Error("Insufficient stock.");
    }

    const totalPrice = expectedPrice * quantity;

    return contract.placeOrder(productId, quantity, { value: totalPrice });
  });
}
function createBuyerControls(product) {
  const controls = document.createElement("div");
  controls.className = "buyer-controls";

  if (!product.active || product.stock === 0n) {
    controls.textContent = "Product unavailable.";
    return controls;
  }

  controls.innerHTML = `
        <form class="buy-form">
            <label>
                Quantity
                <input type="number" name="quantity"
                       min="1" max="${product.stock}"
                       step="1" value="1" required>
            </label>

            <p>Total: <strong class="total-price"></strong></p>

            <button type="submit">Buy Product</button>
        </form>
    `;

  const form = controls.querySelector(".buy-form");
  const quantityInput = form.elements.namedItem("quantity");
  const totalElement = controls.querySelector(".total-price");
  const buyButton = form.querySelector("button");

  function updateTotal() {
    try {
      const quantity = parseQuantity(quantityInput.value);

      if (quantity > product.stock) {
        throw new Error("Insufficient stock.");
      }

      const total = product.price * quantity;

      totalElement.textContent = ethers.formatEther(total) + " ETH";

      buyButton.disabled = false;
    } catch {
      totalElement.textContent = "Invalid quantity";
      buyButton.disabled = true;
    }
  }

  quantityInput.addEventListener("input", updateTotal);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    await placeOrder(product.id, quantityInput.value, product.price);
  });

  updateTotal();

  return controls;
}
async function cancelOrder(orderId) {
  return runTransaction((contract) => {
    return contract.cancelOrder(orderId);
  });
}

async function confirmReceipt(orderId) {
  return runTransaction((contract) => {
    return contract.confirmReceipt(orderId);
  });
}

async function refundExpiredOrder(orderId) {
  return runTransaction((contract) => {
    return contract.refundExpiredOrder(orderId);
  });
}

async function withdraw() {
  return runTransaction((contract) => {
    return contract.withdraw();
  });
}
function createActionButton(text, action, className = "") {
  const button = document.createElement("button");

  button.type = "button";
  button.textContent = text;
  button.className = className;

  button.addEventListener("click", action);

  return button;
}
function createBuyerOrderControls(order, currentTime) {
  const controls = document.createElement("div");
  controls.className = "order-controls";

  if (order.status === OrderStatus.Ordered) {
    controls.appendChild(
      createActionButton(
        "Cancel Order",
        () => cancelOrder(order.id),
        "danger-button",
      ),
    );
  }

  if (order.status === OrderStatus.Delivered) {
    controls.appendChild(
      createActionButton("Confirm Receipt", () => confirmReceipt(order.id)),
    );
  }

  if (
    (order.status === OrderStatus.Confirmed ||
      order.status === OrderStatus.Shipped) &&
    currentTime > order.deadline
  ) {
    controls.appendChild(
      createActionButton(
        "Request Refund",
        () => refundExpiredOrder(order.id),
        "danger-button",
      ),
    );
  }

  return controls;
}
async function loadOrders(refreshId) {
  const contract = marketplace;
  const account = currentAccount;
  const currentProvider = provider;

  if (!contract || !account || !currentProvider) {
    return;
  }

  const isSeller = account.toLowerCase() === sellerAddress.toLowerCase();
  const fragment = document.createDocumentFragment();

  const orderCount = await contract.orderCount();
  const latestBlock = await currentProvider.getBlock("latest");
  const currentTime = BigInt(latestBlock.timestamp);

  let visibleOrders = 0;

  for (let id = 1n; id <= orderCount; id++) {
    const order = await contract.orders(id);

    const isBuyer = account.toLowerCase() === order.buyer.toLowerCase();

    const isCourier = account.toLowerCase() === order.courier.toLowerCase();

    if (!isSeller && !isBuyer && !isCourier) {
      continue;
    }

    visibleOrders++;

    const product = await contract.products(order.productId);
    const statusMeta = getStatusMeta(order.status);

    const card = document.createElement("article");
    card.className = "order-card";

    const top = document.createElement("div");
    top.className = "card-top";

    const title = document.createElement("h3");
    title.textContent = `Order #${order.id} — ${product.name}`;

    const status = document.createElement("span");
    status.className = `status-badge ${statusMeta.className}`;
    status.textContent = statusMeta.text;

    top.append(title, status);

    const metrics = document.createElement("div");
    metrics.className = "metric-grid";
    metrics.innerHTML = `
            <div class="metric-box">
                <span class="metric-label">Quantity</span>
                <strong>${order.quantity} units</strong>
            </div>
            <div class="metric-box">
                <span class="metric-label">Total price</span>
                <strong>${ethers.formatEther(order.totalPrice)} ETH</strong>
            </div>
        `;

    const details = document.createElement("div");
    details.className = "order-details";
    details.innerHTML = `
            <p><strong>Product ID:</strong> #${order.productId}</p>
            <p><strong>Buyer:</strong> <span class="mono">${shortenAddress(
              order.buyer,
            )}</span></p>
            <p><strong>Courier:</strong> <span class="mono">${shortenAddress(
              order.courier,
            )}</span></p>
            <p><strong>Deadline:</strong> ${formatDeadline(order.deadline)}</p>
        `;

    card.append(top, metrics, details);

    if (isSeller) {
      card.appendChild(createSellerOrderControls(order, currentTime));
    }

    if (isBuyer) {
      card.appendChild(createBuyerOrderControls(order, currentTime));
    }

    if (isCourier) {
      card.appendChild(createCourierOrderControls(order, currentTime));
    }

    fragment.appendChild(card);
  }

  if (visibleOrders === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No orders available.";
    fragment.appendChild(empty);
  }

  if (
    refreshId !== walletRefreshId ||
    contract !== marketplace ||
    account !== currentAccount
  ) {
    return;
  }

  orderCountSummary.textContent = `${visibleOrders} visible orders`;

  ordersElement.replaceChildren(fragment);
}
async function confirmOrder(orderId) {
  return runTransaction((contract) => {
    return contract.confirmOrder(orderId);
  });
}

async function assignCourier(orderId, courierAddress) {
  return runTransaction((contract) => {
    const address = courierAddress.trim();

    if (!ethers.isAddress(address)) {
      throw new Error("Invalid Ethereum address.");
    }

    if (address === ethers.ZeroAddress) {
      throw new Error("Courier address cannot be zero.");
    }

    return contract.assignCourier(orderId, address);
  });
}

async function markDelivered(orderId) {
  return runTransaction((contract) => {
    return contract.markDelivered(orderId);
  });
}
function createSellerOrderControls(order, currentTime) {
  const controls = document.createElement("div");
  controls.className = "order-controls";

  if (order.status === OrderStatus.Ordered) {
    controls.appendChild(
      createActionButton("Confirm Order", () => confirmOrder(order.id)),
    );
  }

  if (order.status === OrderStatus.Confirmed && currentTime <= order.deadline) {
    const form = document.createElement("form");
    form.className = "courier-form";

    form.innerHTML = `
            <label>
                Courier address
                <input type="text" name="courierAddress"
                       placeholder="0x..."
                       required>
            </label>

            <button type="submit">Assign Courier</button>
        `;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const address = form.elements.namedItem("courierAddress").value;

      await assignCourier(order.id, address);
    });

    controls.appendChild(form);
  }

  return controls;
}
function createCourierOrderControls(order, currentTime) {
  const controls = document.createElement("div");
  controls.className = "order-controls";

  if (order.status === OrderStatus.Shipped && currentTime <= order.deadline) {
    controls.appendChild(
      createActionButton("Mark as Delivered", () => markDelivered(order.id)),
    );
  }

  return controls;
}
connectButton.addEventListener("click", connectWallet);
switchAccountButton.addEventListener("click", switchAccount);
addProductForm.addEventListener("submit", addProduct);
withdrawButton.addEventListener("click", withdraw);
