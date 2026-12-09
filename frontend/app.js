const connectButton = document.getElementById("connectWallet");
const accountElement = document.getElementById("account");
const networkElement = document.getElementById("network");
const balanceElement = document.getElementById("balance");
const statusElement = document.getElementById("status");

const HARDHAT_CHAIN_ID = 31337n;

let currentAccount = null;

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
  currentAccount = null;
  accountElement.textContent = "Not connected";
  balanceElement.textContent = "-";
  networkElement.textContent = "Unknown";
  connectButton.textContent = "Connect Wallet";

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

    if (!isHardhat) {
      statusElement.textContent = "Please switch to Hardhat Local Network.";
      return;
    }

    const balance = await window.ethereum.request({
      method: "eth_getBalance",
      params: [currentAccount, "latest"],
    });

    balanceElement.textContent = formatBalance(balance) + " ETH";
    statusElement.textContent = "Wallet connected successfully!";
  } catch (error) {
    statusElement.textContent =
      "Failed to load wallet information: " + error.message;
  }
}

function formatBalance(balance) {
  const wei = BigInt(balance);
  const unit = 10n ** 18n;
  const whole = wei / unit;
  const fraction = (wei % unit).toString().padStart(18, "0").slice(0, 6);

  return whole.toString() + "." + fraction;
}

connectButton.addEventListener("click", connectWallet);

if (window.ethereum) {
  window.ethereum.on("accountsChanged", updateWalletInfo);
  window.ethereum.on("chainChanged", updateWalletInfo);

  updateWalletInfo();
}
