# CertiChain

**Blockchain-Based Academic Certificate Verification System** - Frontend (Member 2)

An authorized institution registers a certificate PDF. The website calculates the PDF's SHA-256 hash and stores it on a blockchain through a Solidity smart contract. Later, anyone can enter the certificate ID, upload a PDF, and the site tells them whether it is **Verified**, **Tampered** or **Not Found**.

> **Status:** the website is finished and working. The blockchain part shows
> "Blockchain Not Connected - Integration Pending" until Member 1 gives you the contract details
> (see [Step 14](#14-where-to-put-member-1s-blockchain-code)). The site never shows a fake success.

---

## Contents

1. [Features](#1-features)
2. [Technology stack](#2-technology-stack)
3. [Folder structure](#3-folder-structure)
4. [Software you need](#4-software-you-need)
5. [Install Node.js](#5-install-nodejs)
6. [Open the project in VS Code](#6-open-the-project-in-vs-code)
7. [Open the terminal](#7-open-the-terminal)
8. [Install the dependencies](#8-install-the-dependencies)
9. [Start the website](#9-start-the-website)
10. [Open it in the browser](#10-open-it-in-the-browser)
11. [Stop the website](#11-stop-the-website)
12. [Connect MetaMask](#12-connect-metamask)
13. [Where to put Member 3's hashing code](#13-where-to-put-member-3s-hashing-code)
14. [Where to put Member 1's blockchain code](#14-where-to-put-member-1s-blockchain-code)
15. [Update the contract address](#15-update-the-contract-address)
16. [Add the contract ABI](#16-add-the-contract-abi)
17. [Configure Ganache](#17-configure-ganache)
18. [Test the registration page](#18-test-the-registration-page)
19. [Test the verification page](#19-test-the-verification-page)
20. [Troubleshooting](#20-troubleshooting)
21. [Interface contract (inputs and outputs)](#21-interface-contract-inputs-and-outputs)

---

## 1. Features

- Home, Register Certificate, Verify Certificate and About pages with a sticky, responsive navigation bar.
- Register form with full validation (required fields, certificate ID format, no future dates).
- PDF upload box: drag and drop, browse, replace, remove. PDF only, maximum 10 MB, and the file's first bytes are checked so a renamed `.txt` file is rejected.
- The file's SHA-256 fingerprint is shown as soon as a PDF is chosen.
- Registration progress shown step by step, success only after the blockchain confirms the transaction. Transaction hash and certificate ID can be copied.
- Verification result in three clear states: **Verified**, **Verification failed (tampered)** and **Not found**.
- Clear error messages: no MetaMask, wallet not connected, wrong network, contract not configured, blockchain unreachable, transaction cancelled, contract error.
- **Verified is never shown unless the record was really read from the blockchain and the hashes match.**
- MetaMask wallet menu: short address, copy address, switch account, disconnect, wrong-network warning.
- No private keys, seed phrases or PDFs are ever stored.

## 2. Technology stack

React 18, Vite, JavaScript, React Router DOM, Ethers.js v6, MetaMask, Lucide React icons, plain CSS, Web Crypto API (SHA-256).

## 3. Folder structure

```
CertiChain/
|-- public/
|   |-- favicon.svg
|-- src/
|   |-- assets/                 (empty - for your own images later)
|   |-- components/
|   |   |-- Navbar.jsx          top bar + mobile menu
|   |   |-- Footer.jsx
|   |   |-- FileUpload.jsx      reusable PDF upload box
|   |   |-- WalletButton.jsx    connect / account menu
|   |   |-- FeatureCard.jsx
|   |   |-- StatusCard.jsx      success / error / warning boxes
|   |   |-- LoadingSpinner.jsx
|   |   |-- CopyButton.jsx
|   |-- context/
|   |   |-- WalletContext.jsx   shares wallet state with all pages
|   |-- pages/
|   |   |-- Home.jsx
|   |   |-- Register.jsx
|   |   |-- Verify.jsx
|   |   |-- About.jsx
|   |   |-- NotFound.jsx
|   |-- utils/
|   |   |-- hash.js             MEMBER 3  (SHA-256)
|   |   |-- blockchain.js       MEMBER 1  (Ethers.js <-> smart contract)
|   |   |-- validation.js       form and file checks
|   |   |-- format.js           small display helpers
|   |-- config/
|   |   |-- contractConfig.js   MEMBER 1  (address, ABI, chain ID, RPC URL)
|   |-- App.jsx
|   |-- main.jsx
|   |-- index.css
|-- index.html
|-- package.json
|-- vite.config.js
|-- README.md
|-- .gitignore
```

## 4. Software you need

| Software | Why | Link |
|---|---|---|
| Node.js (version 18 or newer; 20 or 22 LTS recommended) | Runs the project | https://nodejs.org |
| VS Code | Code editor | https://code.visualstudio.com |
| Google Chrome, Edge or Firefox | Browser | |
| MetaMask extension | Wallet | https://metamask.io/download |
| Ganache | Local test blockchain (needed once Member 1's contract is ready) | https://archive.trufflesuite.com/ganache |

## 5. Install Node.js

1. Go to https://nodejs.org and download the **LTS** version.
2. Run the installer and keep clicking **Next** (keep the default options).
3. Restart your computer if the installer asks.
4. Check it worked. Open a terminal (Step 7) and type:

```
node -v
npm -v
```

Both should print a version number, for example `v22.11.0` and `10.9.0`.

## 6. Open the project in VS Code

1. Unzip `CertiChain_Frontend.zip`. You will get a folder called `CertiChain`.
2. Open VS Code.
3. Click **File > Open Folder...** and choose the `CertiChain` folder.

## 7. Open the terminal

Inside VS Code: click **Terminal > New Terminal** (or press Ctrl + ` ). The terminal opens at the bottom, already inside the project folder.

## 8. Install the dependencies

Type this in the terminal and press Enter. It needs internet and takes about a minute. Do this **once**.

```
npm install
```

## 9. Start the website

```
npm run dev
```

You will see something like:

```
  VITE v5.4.x  ready in 400 ms
  Local:   http://localhost:5173/
```

The browser usually opens by itself.

## 10. Open it in the browser

If the browser did not open, go to **http://localhost:5173** yourself.

Use `localhost`. SHA-256 hashing only works on `localhost` or `https`, not on an address like `192.168.x.x`.

## 11. Stop the website

Click in the terminal and press **Ctrl + C**. If it asks "Terminate batch job?", type `Y` and press Enter.

To build a production copy: `npm run build` (output goes to the `dist` folder).

## 12. Connect MetaMask

1. Install MetaMask from https://metamask.io/download and create a wallet. **Never share your seed phrase with anyone and never type it into this website.** CertiChain never asks for it.
2. Reload the CertiChain page.
3. Click **Connect Wallet** (top right). MetaMask opens - choose an account and approve.
4. Your short address appears. Click it for the menu: copy address, switch account, disconnect.
5. The website reacts if you change account or network inside MetaMask.

For registering certificates, MetaMask must be on the same network as the contract (Ganache), and use the account that Member 1's contract treats as administrator. The **smart contract** must enforce who is an administrator - the website cannot do that safely.

## 13. Where to put Member 3's hashing code

File: **`src/utils/hash.js`**

It already contains a working SHA-256 using the browser's built-in Web Crypto API. When Member 3 gives you their final code, replace the inside of these two functions. Keep the names and what they return:

- `calculateFileHash(file)` returns a Promise of **64 lowercase hex characters** (no `0x`).
- `compareHashes(a, b)` returns `true` / `false`.

Nothing else in the website needs to change.

## 14. Where to put Member 1's blockchain code

Files:

- **`src/config/contractConfig.js`** - the only file Member 1's details go into.
- `src/utils/blockchain.js` - already written with Ethers.js v6. You normally do **not** need to edit it.

Member 1 must give you:

1. The deployed **contract address**
2. The **ABI**
3. The **chain ID** and **RPC URL** of the network
4. The Solidity **function names**, **parameter order** and **return values**

## 15. Update the contract address

Open `src/config/contractConfig.js` and change:

```js
export const CONTRACT_ADDRESS = "0xYourDeployedContractAddress";
```

## 16. Add the contract ABI

In the same file, paste Member 1's ABI array:

```js
export const CONTRACT_ABI = [ /* paste the ABI here */ ];
```

Then also set:

```js
export const EXPECTED_CHAIN_ID = 1337;                  // a number, not text
export const RPC_URL = "http://127.0.0.1:7545";         // Ganache RPC URL
```

**If Member 1 used different function names**, change them here:

```js
export const FUNCTION_NAMES = {
  register: "registerCertificate",
  get: "getCertificate",
  exists: "certificateExists",   // set to "" if the contract has no such function
};
```

**If the parameters are in a different order**, edit `buildRegisterArgs(data)` in the same file and list the values in the contract's order. If the contract returns the record in a different shape, edit `parseCertificateRecord(raw)`. The default understands named outputs (`studentName`, `courseName`, `fileHash`...) and the order `[studentName, registrationNumber, courseName, institutionName, issueDate, fileHash]`.

If the contract expects the hash as `bytes32`, use `"0x" + data.fileHash` in `buildRegisterArgs`.

Optional: if the contract emits an event when registering, put its name in `REGISTERED_EVENT.name` and the Verified result will also show the original transaction hash.

After saving the file, the page refreshes by itself. The yellow "Integration Pending" message disappears when the address, ABI and chain ID are all filled in.

## 17. Configure Ganache

1. Install and open Ganache, then click **Quickstart**.
2. Note the **RPC SERVER** at the top (for example `HTTP://127.0.0.1:7545`) - this is your `RPC_URL`.
3. Find the chain ID: Ganache desktop is usually `5777` (the Ethereum network ID), Ganache CLI / newer versions use `1337`. Ask Member 1 which one their deployment uses. Use that number as `EXPECTED_CHAIN_ID`.
4. Add the network in MetaMask: **Networks > Add a network > Add a network manually**
   - Network name: `Ganache`
   - RPC URL: your RPC server address
   - Chain ID: the chain ID from step 3
   - Currency symbol: `ETH`
5. Import a Ganache account into MetaMask: in Ganache click the key icon beside an account, copy its **private key**, then in MetaMask choose **Import account** and paste it. Do this **only for Ganache test accounts**, never for a real wallet, and never put a private key in the project files.
6. Use the account that deployed the contract (usually the first Ganache account) when registering, if Member 1's contract allows only the deployer to register.

## 18. Test the registration page

1. Make sure Ganache is running, the contract details are filled in (Steps 15-16), MetaMask is on the Ganache network and connected.
2. Open **Register Certificate**. The "Connection status" panel should show four ticks.
3. Fill the form, for example:
   - Student full name: `Ananya Rout`
   - Registration number: `2101289045`
   - Certificate ID: `CERT-2026-001`
   - Course: `B.Tech Computer Science`
   - Institution: `Sample Institute of Technology`
   - Issue date: any past date
4. Upload any real PDF. Its SHA-256 appears under the upload box.
5. Tick the confirmation box and click **Register Certificate on Blockchain**.
6. MetaMask opens - click **Confirm**.
7. After confirmation you see the success page with the transaction hash. Registering the same ID again is refused.

**Before the contract is ready:** fill the form and click the button. You should see "Blockchain Not Connected - Integration Pending" and nothing else happens. That is correct.

You can also test the validation: leave fields empty, try a `.txt` file, or a PDF over 10 MB.

## 19. Test the verification page

1. Open **Verify Certificate**.
2. Enter `CERT-2026-001` and upload the **same PDF** you registered. Result: **Certificate Verified**.
3. Upload a **different** PDF (or edit and re-save the original) with the same ID. Result: **Certificate Verification Failed**, with both hashes shown.
4. Enter an ID that was never registered, for example `CERT-9999`. Result: **Certificate Not Found**.
5. Stop Ganache and verify again. You get "Cannot reach the blockchain", never "Verified".

## 20. Troubleshooting

| Problem | Fix |
|---|---|
| `'npm' is not recognized` / `command not found` | Node.js is not installed or the terminal was opened before installing. Install Node.js (Step 5), then close and reopen VS Code. |
| `npm install` fails with network errors | Check your internet. Try again. Delete the `node_modules` folder and `package-lock.json`, then run `npm install` again. |
| Port 5173 already in use | Close the other terminal that is running the site, or run `npm run dev -- --port 3000`. |
| Page is blank | Press F12 and read the Console tab. Make sure you ran `npm install` and opened `http://localhost:5173`. |
| Fonts look different / plain | Google Fonts needs internet. The site falls back to Georgia and system fonts offline. |
| "This browser cannot calculate SHA-256" | You opened the site on a non-localhost HTTP address. Use `http://localhost:5173`. |
| "MetaMask not found" | Install the extension and reload the page. |
| "Blockchain Not Connected - Integration Pending" | `CONTRACT_ADDRESS`, `CONTRACT_ABI` or `EXPECTED_CHAIN_ID` is still empty in `contractConfig.js`. The message lists what is missing. |
| "Wrong network" | In MetaMask switch to the Ganache network whose chain ID matches `EXPECTED_CHAIN_ID`. |
| "Cannot reach the blockchain" | Start Ganache and check `RPC_URL`. |
| "The function ... was not found in CONTRACT_ABI" | The name in `FUNCTION_NAMES` does not match the ABI. Fix it in `contractConfig.js`. |
| "The contract returned no usable data" | Wrong contract address, or the contract was redeployed on a fresh Ganache. Update the address and ABI. |
| Transaction fails with "Only admin..." (or similar) | The connected MetaMask account is not allowed by the contract. Switch to the administrator account. |
| MetaMask nonce errors after restarting Ganache | MetaMask > Settings > Advanced > **Clear activity tab data**. |
| Disconnect does not remove the site in MetaMask | Disconnect only hides the wallet on this site. Remove the site in MetaMask > Connected sites. |

## 21. Interface contract (inputs and outputs)

The pages only use the functions below, so Member 1 and Member 3 can change their internals without touching the pages.

### `src/utils/hash.js` (Member 3)

| Function | Input | Output |
|---|---|---|
| `calculateFileHash(file)` | a PDF `File` object | `Promise<string>`: 64 lowercase hex characters. Throws an `Error` with a readable message on failure. |
| `compareHashes(a, b)` | two hash strings | `boolean`. `true` only if both are valid 64-character hashes and equal. |

### `src/utils/blockchain.js` (Member 1)

| Function | Input | Output |
|---|---|---|
| `connectWallet()` | none | `Promise<string>` the account address. Throws `BlockchainError` (`NO_WALLET`, `USER_REJECTED`...). |
| `getWalletAddress()` | none | `Promise<string \| null>` current address, `null` if not connected. No popup. |
| `getNetworkInfo()` | none | `Promise<{ available, chainId, name, expectedChainId, isCorrectNetwork }>` |
| `registerCertificate(data, onProgress?)` | `data = { certificateId, studentName, registrationNumber, courseName, institutionName, issueDate ("YYYY-MM-DD"), fileHash }` | `Promise<{ transactionHash, blockNumber, from }>`, resolved **only after the transaction is confirmed**. Throws `BlockchainError`. |
| `getCertificate(certificateId)` | certificate ID string | `Promise<null \| { certificateId, studentName, registrationNumber, courseName, institutionName, issueDate, fileHash, transactionHash? }>`. `null` means **not found**. Throws `BlockchainError` if the blockchain cannot be reached. |
| `certificateExists(certificateId)` | certificate ID string | `Promise<boolean>` |
| `checkBlockchainReady({ needsSigner })` | `needsSigner`: `true` for registration | resolves `true` or throws `BlockchainError` |
| `describeBlockchainError(error)` | any error | `{ code, title, message }` for display |

Error codes used: `NOT_CONFIGURED`, `NO_WALLET`, `NOT_CONNECTED`, `WRONG_NETWORK`, `USER_REJECTED`, `WALLET_BUSY`, `NETWORK_FAILURE`, `ALREADY_REGISTERED`, `CONTRACT_ERROR`, `NOT_FOUND`.

### `src/config/contractConfig.js` (Member 1)

`CONTRACT_ADDRESS`, `CONTRACT_ABI`, `EXPECTED_CHAIN_ID`, `RPC_URL`, `NETWORK_NAME`, `FUNCTION_NAMES`, `NOT_FOUND_PATTERN`, `REGISTERED_EVENT`, plus three adapters: `buildRegisterArgs(data)`, `buildGetArgs(id)`, `parseCertificateRecord(raw)`.

---

### A note on security

- The website never asks for or stores private keys, passwords or seed phrases.
- Uploaded PDFs are read in the browser to calculate the hash. They are not uploaded or saved anywhere.
- Hiding buttons in the frontend is not security. The smart contract itself must only allow authorized administrators to register certificates.
