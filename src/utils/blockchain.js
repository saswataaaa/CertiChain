// =====================================================================
//  src/utils/blockchain.js
//  MEMBER 1 WILL PROVIDE THE ACTUAL SMART CONTRACT ABI, ADDRESS AND
//  FUNCTION DETAILS HERE (they live in src/config/contractConfig.js).
//
//  ALL blockchain communication happens in this file, using Ethers.js v6.
//  The React pages only call the functions exported below, so they never
//  contain Ethers.js or Solidity-specific code.
//
//  Exported functions:
//    connectWallet(), disconnectWallet(), switchWalletAccount()
//    getWalletAddress(), getNetworkInfo(), isWalletInstalled()
//    checkBlockchainReady({ needsSigner })
//    registerCertificate(certificateData, onProgress)
//    getCertificate(certificateId)
//    certificateExists(certificateId)
//    describeBlockchainError(error), subscribeToWalletEvents(handlers)
// =====================================================================

import { BrowserProvider, JsonRpcProvider, Contract, isAddress } from "ethers";
import {
  CONTRACT_ADDRESS,
  CONTRACT_ABI,
  EXPECTED_CHAIN_ID,
  RPC_URL,
  NETWORK_NAME,
  FUNCTION_NAMES,
  NOT_FOUND_PATTERN,
  REGISTERED_EVENT,
  buildRegisterArgs,
  buildGetArgs,
  parseCertificateRecord,
} from "../config/contractConfig";

const DISCONNECT_KEY = "certichain.walletDisconnected";

/** Error with a short `code` the pages can react to. */
export class BlockchainError extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.name = "BlockchainError";
    this.code = code;
    this.details = details;
  }
}

// ---------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------

export function isWalletInstalled() {
  return typeof window !== "undefined" && Boolean(window.ethereum);
}

function isUiDisconnected() {
  try {
    return localStorage.getItem(DISCONNECT_KEY) === "1";
  } catch {
    return false;
  }
}

function setUiDisconnected(value) {
  try {
    if (value) localStorage.setItem(DISCONNECT_KEY, "1");
    else localStorage.removeItem(DISCONNECT_KEY);
  } catch {
    /* storage unavailable - ignore */
  }
}

/** Tells the pages which contract settings are still missing. */
export function getContractStatus() {
  const missing = [];
  if (!CONTRACT_ADDRESS || !isAddress(CONTRACT_ADDRESS)) missing.push("CONTRACT_ADDRESS");
  if (!Array.isArray(CONTRACT_ABI) || CONTRACT_ABI.length === 0) missing.push("CONTRACT_ABI");
  if (!Number.isInteger(EXPECTED_CHAIN_ID)) missing.push("EXPECTED_CHAIN_ID");
  return { configured: missing.length === 0, missing };
}

function getBrowserProvider() {
  if (!isWalletInstalled()) {
    throw new BlockchainError("NO_WALLET", "MetaMask was not found in this browser.");
  }
  // A fresh provider each time avoids stale-network problems after the
  // user switches networks in MetaMask.
  return new BrowserProvider(window.ethereum);
}

// ---------------------------------------------------------------------
// Error handling
// ---------------------------------------------------------------------

function cleanReason(text) {
  return String(text || "")
    .trim()
    .replace(/^.*?VM Exception while processing transaction:\s*/is, "")
    .replace(/^.*?execution reverted:?\s*/is, "")
    .replace(/^revert:?\s*/i, "")
    .replace(/\s*\(\w+=.*$/s, "") // drop ethers' technical suffix
    .replace(/^"(.*)"$/s, "$1")
    .trim();
}

// Find the most helpful human-readable reason inside an error object.
function extractReason(err) {
  const candidates = [
    err?.revert?.args?.[0],
    err?.reason,
    err?.info?.error?.data?.reason,
    err?.info?.error?.data?.message,
    err?.info?.error?.message,
    err?.shortMessage,
    err?.message,
  ];
  for (const candidate of candidates) {
    if (typeof candidate !== "string") continue;
    const reason = cleanReason(candidate);
    if (reason && reason.toLowerCase() !== "revert") return reason;
  }
  return "";
}

function wrapError(err) {
  if (err instanceof BlockchainError) return err;

  const code = err?.code;
  const nested = err?.info?.error?.code;
  const text = String(err?.message || "").toLowerCase();

  if (code === 4001 || nested === 4001 || code === "ACTION_REJECTED") {
    return new BlockchainError("USER_REJECTED", "The request was cancelled in MetaMask.");
  }
  if (code === -32002) {
    return new BlockchainError("WALLET_BUSY", "A MetaMask request is already open.");
  }
  if (code === "INSUFFICIENT_FUNDS") {
    return new BlockchainError("CONTRACT_ERROR", "This account does not have enough ETH to pay the transaction fee.");
  }
  if (code === "CALL_EXCEPTION") {
    const reason = extractReason(err);
    if (reason && NOT_FOUND_PATTERN.test(reason)) {
      return new BlockchainError("NOT_FOUND", reason);
    }
    return new BlockchainError(
      "CONTRACT_ERROR",
      reason || "The smart contract rejected the request."
    );
  }
  if (code === "BAD_DATA") {
    return new BlockchainError(
      "CONTRACT_ERROR",
      "The contract returned no usable data. Check the contract address, ABI, function names and network."
    );
  }
  if (
    ["NETWORK_ERROR", "SERVER_ERROR", "TIMEOUT"].includes(code) ||
    text.includes("failed to fetch") ||
    text.includes("could not detect network") ||
    text.includes("econnrefused") ||
    text.includes("networkerror")
  ) {
    return new BlockchainError("NETWORK_FAILURE", "The blockchain network could not be reached.");
  }
  return new BlockchainError("CONTRACT_ERROR", extractReason(err) || "Something went wrong.");
}

/** Turns any error into { code, title, message } for display. */
export function describeBlockchainError(err) {
  const e = err instanceof BlockchainError ? err : wrapError(err);
  const expected = Number.isInteger(EXPECTED_CHAIN_ID) ? EXPECTED_CHAIN_ID : "the contract's chain";

  switch (e.code) {
    case "NOT_CONFIGURED":
      return {
        code: e.code,
        title: "Blockchain Not Connected \u2013 Integration Pending",
        message:
          "The smart contract details have not been added yet, so nothing can be registered or checked on the blockchain. " +
          "Member 1 needs to fill in src/config/contractConfig.js." +
          (e.details.missing?.length ? ` Still missing: ${e.details.missing.join(", ")}.` : ""),
      };
    case "NO_WALLET":
      return {
        code: e.code,
        title: "MetaMask not found",
        message:
          "Install the MetaMask browser extension, then reload this page. Verification can also work without MetaMask once an RPC URL is set in contractConfig.js.",
      };
    case "NOT_CONNECTED":
      return {
        code: e.code,
        title: "Wallet not connected",
        message: "Connect your MetaMask wallet using the button at the top of the page, then try again.",
      };
    case "WRONG_NETWORK":
      return {
        code: e.code,
        title: "Wrong network",
        message: `MetaMask is on chain ID ${e.details.chainId ?? "unknown"}, but this project expects chain ID ${expected} (${NETWORK_NAME}). Switch networks in MetaMask and try again.`,
      };
    case "USER_REJECTED":
      return {
        code: e.code,
        title: "Request cancelled",
        message: "You rejected the request in MetaMask. Nothing was changed on the blockchain.",
      };
    case "WALLET_BUSY":
      return {
        code: e.code,
        title: "MetaMask is waiting for you",
        message: "A request is already open. Click the MetaMask icon in your browser toolbar and approve or reject it.",
      };
    case "NETWORK_FAILURE":
      return {
        code: e.code,
        title: "Cannot reach the blockchain",
        message: "Check that Ganache is running and that RPC_URL in contractConfig.js is correct, then try again.",
      };
    case "ALREADY_REGISTERED":
      return {
        code: e.code,
        title: "Certificate ID already registered",
        message: "A certificate with this ID already exists on the blockchain. Use a different Certificate ID.",
      };
    default:
      return {
        code: e.code || "ERROR",
        title: "The smart contract returned an error",
        message: e.message || "Something went wrong. Please try again.",
      };
  }
}

// ---------------------------------------------------------------------
// Wallet
// ---------------------------------------------------------------------

/** Ask MetaMask to connect. Resolves with the account address. */
export async function connectWallet() {
  try {
    const provider = getBrowserProvider();
    const accounts = await provider.send("eth_requestAccounts", []);
    if (!accounts || accounts.length === 0) {
      throw new BlockchainError("NOT_CONNECTED", "No account was returned by MetaMask.");
    }
    setUiDisconnected(false);
    return accounts[0];
  } catch (err) {
    throw wrapError(err);
  }
}

/** Hide the wallet from the website. (MetaMask itself stays authorised.) */
export function disconnectWallet() {
  setUiDisconnected(true);
}

/** Open MetaMask's account picker so the user can choose another account. */
export async function switchWalletAccount() {
  try {
    if (!isWalletInstalled()) throw new BlockchainError("NO_WALLET", "MetaMask was not found.");
    await window.ethereum.request({
      method: "wallet_requestPermissions",
      params: [{ eth_accounts: {} }],
    });
    setUiDisconnected(false);
    return await getWalletAddress();
  } catch (err) {
    throw wrapError(err);
  }
}

/** Current account WITHOUT showing a popup. Returns null if not connected. */
export async function getWalletAddress() {
  if (!isWalletInstalled() || isUiDisconnected()) return null;
  try {
    const accounts = await window.ethereum.request({ method: "eth_accounts" });
    return accounts && accounts.length ? accounts[0] : null;
  } catch {
    return null;
  }
}

/** Which network MetaMask is on, and whether it is the expected one. */
export async function getNetworkInfo() {
  const expectedChainId = Number.isInteger(EXPECTED_CHAIN_ID) ? EXPECTED_CHAIN_ID : null;
  const base = {
    available: false,
    chainId: null,
    name: null,
    expectedChainId,
    expectedName: NETWORK_NAME,
    isCorrectNetwork: false,
  };
  if (!isWalletInstalled()) return base;
  try {
    const network = await getBrowserProvider().getNetwork();
    const chainId = Number(network.chainId);
    return {
      ...base,
      available: true,
      chainId,
      name: network.name && network.name !== "unknown" ? network.name : null,
      isCorrectNetwork: expectedChainId !== null && chainId === expectedChainId,
    };
  } catch (err) {
    throw wrapError(err);
  }
}

/** Lets the wallet context react to account / network changes. */
export function subscribeToWalletEvents({ onAccountsChanged, onChainChanged } = {}) {
  if (!isWalletInstalled() || typeof window.ethereum.on !== "function") return () => {};
  const eth = window.ethereum;
  const accountsHandler = (accounts) => onAccountsChanged?.(accounts);
  const chainHandler = () => onChainChanged?.();
  eth.on("accountsChanged", accountsHandler);
  eth.on("chainChanged", chainHandler);
  return () => {
    eth.removeListener?.("accountsChanged", accountsHandler);
    eth.removeListener?.("chainChanged", chainHandler);
  };
}

// ---------------------------------------------------------------------
// Readiness check (used by the pages before doing any work)
// ---------------------------------------------------------------------

/**
 * Throws a BlockchainError describing the first thing that is not ready.
 * needsSigner = true  -> registration (needs MetaMask + right network)
 * needsSigner = false -> verification (read-only)
 */
export async function checkBlockchainReady({ needsSigner = false } = {}) {
  const status = getContractStatus();
  if (!status.configured) {
    throw new BlockchainError("NOT_CONFIGURED", "Contract settings are missing.", {
      missing: status.missing,
    });
  }

  const usesWallet = needsSigner || !RPC_URL;
  if (usesWallet && !isWalletInstalled()) {
    throw new BlockchainError("NO_WALLET", "MetaMask was not found in this browser.");
  }
  if (needsSigner) {
    const address = await getWalletAddress();
    if (!address) throw new BlockchainError("NOT_CONNECTED", "Wallet is not connected.");
  }
  if (usesWallet) {
    const network = await getNetworkInfo();
    if (!network.isCorrectNetwork) {
      throw new BlockchainError("WRONG_NETWORK", "Wrong network.", { chainId: network.chainId });
    }
  }
  return true;
}

// ---------------------------------------------------------------------
// Contract access
// ---------------------------------------------------------------------

async function getReadContract() {
  await checkBlockchainReady({ needsSigner: false });
  // Read-only provider: a direct RPC connection if one is configured,
  // otherwise MetaMask's connection.
  const provider = RPC_URL
    ? new JsonRpcProvider(RPC_URL, EXPECTED_CHAIN_ID, { staticNetwork: true })
    : getBrowserProvider();
  return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
}

function getContractFunction(contract, name) {
  if (!name) {
    throw new BlockchainError("CONTRACT_ERROR", "A function name is missing in contractConfig.js.");
  }
  try {
    return contract.getFunction(name);
  } catch {
    throw new BlockchainError(
      "CONTRACT_ERROR",
      `The function "${name}" was not found in CONTRACT_ABI. Update FUNCTION_NAMES in contractConfig.js.`
    );
  }
}

async function findTransactionHash(contract, certificateId) {
  if (!REGISTERED_EVENT.name) return undefined;
  try {
    const filter = contract.filters[REGISTERED_EVENT.name](...REGISTERED_EVENT.filterArgs(certificateId));
    const logs = await contract.queryFilter(filter, 0, "latest");
    return logs.length ? logs[logs.length - 1].transactionHash : undefined;
  } catch {
    return undefined; // optional extra - never block verification
  }
}

// ---------------------------------------------------------------------
// Public contract functions
// ---------------------------------------------------------------------

/**
 * Get a certificate record. Resolves with:
 *   { certificateId, studentName, registrationNumber, courseName,
 *     institutionName, issueDate, fileHash, transactionHash? }
 * or `null` if no certificate exists for that ID.
 * Throws BlockchainError if the blockchain cannot be reached.
 */
export async function getCertificate(certificateId) {
  const id = String(certificateId || "").trim();
  try {
    const contract = await getReadContract();
    const getFn = getContractFunction(contract, FUNCTION_NAMES.get);
    let raw;
    try {
      raw = await getFn(...buildGetArgs(id));
    } catch (err) {
      const wrapped = wrapError(err);
      if (wrapped.code === "NOT_FOUND") return null;
      throw wrapped;
    }
    const record = parseCertificateRecord(raw);
    if (!record) return null;
    const transactionHash = await findTransactionHash(contract, id);
    return { certificateId: id, ...record, transactionHash };
  } catch (err) {
    throw wrapError(err);
  }
}

/** true / false - does a certificate with this ID exist? */
export async function certificateExists(certificateId) {
  const id = String(certificateId || "").trim();
  if (!FUNCTION_NAMES.exists) {
    return Boolean(await getCertificate(id));
  }
  try {
    const contract = await getReadContract();
    const existsFn = getContractFunction(contract, FUNCTION_NAMES.exists);
    return Boolean(await existsFn(...buildGetArgs(id)));
  } catch (err) {
    const wrapped = wrapError(err);
    if (wrapped.code === "NOT_FOUND") return false;
    throw wrapped;
  }
}

/**
 * Register a certificate on the blockchain (administrator action).
 * certificateData: { certificateId, studentName, registrationNumber,
 *                    courseName, institutionName, issueDate, fileHash }
 * onProgress(step): called with "checking" | "wallet" | "confirming"
 * Resolves ONLY after the transaction is confirmed:
 *   { transactionHash, blockNumber, from }
 * NOTE: the smart contract itself must enforce who is allowed to register.
 */
export async function registerCertificate(certificateData, onProgress = () => {}) {
  try {
    await checkBlockchainReady({ needsSigner: true });

    onProgress("checking");
    if (await certificateExists(certificateData.certificateId)) {
      throw new BlockchainError("ALREADY_REGISTERED", "Certificate ID already registered.");
    }

    const signer = await getBrowserProvider().getSigner();
    const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
    const registerFn = getContractFunction(contract, FUNCTION_NAMES.register);

    onProgress("wallet"); // MetaMask popup appears here
    const tx = await registerFn(...buildRegisterArgs(certificateData));

    onProgress("confirming", tx.hash);
    const receipt = await tx.wait();
    if (!receipt || receipt.status !== 1) {
      throw new BlockchainError("CONTRACT_ERROR", "The transaction was mined but failed on the blockchain.");
    }

    return {
      transactionHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      from: await signer.getAddress(),
    };
  } catch (err) {
    throw wrapError(err);
  }
}
