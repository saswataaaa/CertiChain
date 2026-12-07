# CertiChain – Blockchain-Based Academic Certificate Verification

CertiChain is a blockchain-based academic certificate verification system designed to make certificate verification more secure, transparent, and reliable.

The application uses **SHA-256 hashing** to generate a unique digital fingerprint of an uploaded certificate and stores the certificate metadata and hash on a blockchain through a Solidity smart contract. During verification, the uploaded document is hashed again and compared with the hash stored on the blockchain to check its authenticity.

## Key Features

- **Certificate Registration:** Register academic certificates on the blockchain.
- **SHA-256 Hashing:** Generate a unique hash for uploaded PDF certificates.
- **Certificate Verification:** Verify certificate authenticity by comparing document hashes.
- **Tamper Detection:** Detect modifications to certificates through hash mismatches.
- **MetaMask Integration:** Connect a crypto wallet to interact with the blockchain.
- **Decentralized Record Storage:** Store certificate metadata and hashes using a Solidity smart contract.
- **Duplicate Prevention:** Prevent registration of an already registered certificate ID.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS |
| Blockchain | Ethereum-compatible local blockchain |
| Smart Contract | Solidity 0.8.20 |
| Blockchain Development | Truffle |
| Local Blockchain | Ganache |
| Wallet | MetaMask |
| Blockchain Integration | Ethers.js v6 |
| Hashing Algorithm | SHA-256 |
| Package Management | npm |

## System Architecture

1. **Frontend:** Users interact with the application to register and verify certificates.
2. **File Hashing:** The uploaded PDF is processed using the SHA-256 algorithm in the browser.
3. **Smart Contract:** Certificate metadata and the generated hash are registered on the blockchain.
4. **Wallet Integration:** MetaMask provides wallet connectivity and transaction approval.
5. **Verification:** The system retrieves the blockchain record and compares its stored hash with the newly generated hash.

## How It Works

### 1. Certificate Registration

1. The issuer opens the certificate registration page.
2. Certificate details are entered, including student name, registration number, certificate ID, course, institution, and issue date.
3. The PDF certificate is uploaded.
4. The application calculates its SHA-256 hash.
5. The certificate details and hash are submitted to the smart contract.
6. The issuer approves the blockchain transaction through MetaMask.
7. The blockchain stores the certificate record.

### 2. Certificate Verification

1. The user opens the verification page.
2. The certificate ID and original PDF are provided.
3. The application calculates the SHA-256 hash of the uploaded PDF.
4. The smart contract is queried for the registered certificate record.
5. The generated hash is compared with the stored hash.
6. The application displays the verification result.

**Matching hashes:** The uploaded document matches the registered document.

**Different hashes:** The uploaded document does not match the registered document.

## Smart Contract Details

**Contract Name:** `CertificateRegistry`

**Solidity Version:** `0.8.20`

The smart contract manages certificate registration and verification records.

### Stored Certificate Information

- Student Name
- Registration Number
- Certificate ID
- Course
- Institution
- Issue Date
- SHA-256 File Hash
- Existence Status

### Smart Contract Functions

| Function | Purpose |
|---|---|
| `registerCertificate()` | Registers a certificate on the blockchain |
| `getCertificate()` | Retrieves certificate information |
| `certificateExists()` | Checks whether a certificate ID is registered |
| `owner()` | Returns the contract owner's address |

Only the contract owner can register certificates. Registered certificate records can be read for verification.

## Project Setup

### Prerequisites

Install the following tools:

- Node.js (v20 recommended)
- npm
- Ganache
- Truffle
- MetaMask
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/saswataaaa/CertiChain.git
cd CertiChain
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Frontend

```bash
npm run dev
```

Open the local development URL displayed in your terminal, usually:

```text
http://localhost:5173
```

### 4. Configure the Blockchain

Start your local Ganache blockchain with Chain ID `1337` and RPC URL:

```text
http://127.0.0.1:8545
```

Compile and deploy the smart contract from the smart contract project directory:

```bash
truffle compile
truffle migrate --network development
```

Configure the deployed contract address, ABI, and network settings in:

```text
src/config/contractConfig.js
```

**Note:** The contract address can change after a fresh deployment. Always use the address returned by your latest deployment.

### 5. Connect MetaMask

- Add the local Ganache network to MetaMask.
- Set the RPC URL to `http://127.0.0.1:8545`.
- Set Chain ID to `1337`.
- Connect MetaMask to the CertiChain application.

## Security Considerations

- SHA-256 hashing helps detect changes in uploaded documents.
- Original PDF files are not stored directly on the blockchain.
- Only certificate metadata and document hashes are recorded.
- Blockchain transactions require wallet authorization.
- Local Ganache accounts should only be used for development and testing.

## Project Scope

This project demonstrates blockchain-based academic certificate registration and verification in a local development environment.

The current implementation uses a browser-based frontend and a Solidity smart contract. It does not use a separate Express REST API or a centralized SQL/MongoDB database.

## Team Contributions

The project was developed collaboratively by a team of three members.

- **Member 1 – Frontend Development:** User interface, navigation, forms, and input validation.
- **Member 2 – Smart Contract Development:** Solidity contract, Truffle deployment, Ganache setup, and contract testing.
- **Member 3 – Hashing and Integration:** SHA-256 PDF hashing, blockchain configuration, frontend-blockchain integration, and testing.

## Future Enhancements

- Deploy the smart contract to a public test network.
- Introduce issuer and institution management.
- Add QR-code-based certificate verification.
- Improve certificate history and transaction tracking.
- Explore decentralized storage for certificate documents.

## Author

**GitHub:** [saswataaaa](https://github.com/saswataaaa)

## License

This project is developed for academic purposes.
