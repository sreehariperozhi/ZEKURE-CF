# ZEKURE-CF: Confidential Crowdfunding Protocol
> **Enterprise-Grade Privacy-Preserving Fundraising Infrastructure on Avalanche**

[![Avalanche](https://img.shields.io/badge/Avalanche-E84142?style=for-the-badge&logo=avalanche&logoColor=white)](https://avax.network)
[![Solidity](https://img.shields.io/badge/Solidity-363636?style=for-the-badge&logo=solidity&logoColor=white)](https://soliditylang.org)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org)
[![Zero Knowledge](https://img.shields.io/badge/ZK--SNARKs-8A2BE2?style=for-the-badge&logo=privacy&logoColor=white)](#)

---

## 📌 Executive Summary

ZEKURE-CF introduces a paradigm shift in decentralized capital formation by resolving the fundamental paradox of public ledger transparency vs. commercial confidentiality. Traditional crowdfunding models on EVM chains expose backer identities, capital deployment velocities, and exact contribution volumes, leading to significant metadata leakage. 

By leveraging Avalanche's **eERC (Encrypted ERC-20)** framework and Zero-Knowledge proofs (zk-SNARKs), ZEKURE-CF establishes a confidential yet verifiable escrow environment. It obfuscates individual transactional payloads while deterministically proving the aggregate integrity of the capital pool. This infrastructure is purpose-built for institutional fundraising, high-net-worth individual (HNWI) participation, and corporate R&D funding where privacy is a hard requirement.

---

## 🏛️ System Architecture

The protocol is designed with a strict separation of concerns across three distinct layers:

### 1. Data Availability & Obfuscation Layer
The smart contract layer does not store plaintext financial data for individual contributions. Instead, it utilizes Partially Homomorphic Encryption (PHE) primitives. Individual commitments are encrypted client-side and transmitted to the contract. The contract homomorphically aggregates these encrypted state transitions to maintain a publicly verifiable global state (`totalRaised`) without decrypting individual vectors.

### 2. Authorization & Compliance Layer (View-Key Subsystem)
To satisfy stringent KYC/AML and corporate governance requirements, the protocol implements an isolated Role-Based Access Control (RBAC) model. The `AuditorManager` maintains a registry of authorized auditor public keys. While the ledger remains zero-knowledge to the public, authorized entities can decrypt transactional payloads using secure view-keys, ensuring 100% regulatory compliance.

### 3. Asynchronous Escrow Engine
Capital is not immediately liquidated to campaign creators. The protocol utilizes a state-machine-driven milestone engine. Funds are locked in a non-custodial vault and iteratively released based on predefined, cryptographically signed milestone completion events.

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        CLIENT ENCLAVE (Wagmi/Viem)                     │
│ 1. User signs payload → 2. Client encrypts (eERC SDK) → 3. RPC Tx Cast │
└─────────────────────────────────────┬──────────────────────────────────┘
                                      │ (Ciphertext Payload)
┌─────────────────────────────────────▼──────────────────────────────────┐
│                          AVALANCHE C-CHAIN                             │
│                                                                        │
│  ┌────────────────────┐      ┌───────────────────────────────┐         │
│  │ eERC Token Bridge  │◄────►│ ConfidentialCrowdfunding.sol  │         │
│  └────────────────────┘      └──────┬───────────────┬────────┘         │
│                                     │               │                  │
│  ┌────────────────────┐      ┌──────▼───────┐ ┌─────▼────────┐         │
│  │ zk-SNARK Verifier  │◄────►│ Private State│ │ Public State │         │
│  └────────────────────┘      └──────────────┘ └──────────────┘         │
│    (Ensures validity)         (Encrypted)       (Aggregates)           │
└────────────────────────────────────────────────────────────────────────┘
```

---

## ⚙️ Core Modules

### 1. Cryptographic Privacy Layer (eERC & ZK)
The core innovation lies in the transition from public state mappings to encrypted state arrays. When a `contribute()` function is invoked, the payload is verified via a zk-SNARK to ensure the sender possesses the required underlying asset without revealing the amount. The contract updates the global counter while appending the encrypted commitment to a private, access-controlled mapping.

### 2. Decentralized Escrow & Milestone Engine
Campaign creators must mathematically define their capital deployment roadmap at inception. The `Milestone` struct enforces sequential execution:
- `uint16 fundPercentage`: Basis points (bps) of total capital locked.
- `enum MilestoneStatus`: State transitions from `Pending` → `Approved` → `Released`.
- **Invariant:** Funds cannot be released out of sequence, and `Σ(fundPercentage) == 10000` (100%).

### 3. Compliance & Auditability Subsystem
The system mitigates the regulatory risks associated with privacy coins/protocols. The `IConfidentialCrowdfunding` interface defines an auditor role. The contract maintains a registry of decrypted metadata accessible **only** via a multi-signature invocation from recognized regulatory addresses, outputting an `AuditReport` struct mapping origin addresses to epoch timestamps and amounts.

---

## 🛠️ Technology Stack

**Consensus & Execution Environment:**
- **Network:** Avalanche C-Chain (Fuji Testnet for staging)
- **Virtual Machine:** EVM (Ethereum Virtual Machine)
- **Smart Contracts:** Solidity `^0.8.24` (Optimized via IR for bytecode minimization)

**Cryptography & Privacy:**
- **Encryption Standard:** Partially Homomorphic Encryption (via eERC SDK)
- **Zero-Knowledge:** zk-SNARKs (for contribution payload verification)

**Client-Side Infrastructure:**
- **Framework:** React 18 / Vite (Strict Mode, Concurrent Rendering)
- **Web3 Interface:** `wagmi` (Hooks-based Ethereum abstraction), `viem` (Low-level RPC interactions)
- **Wallet Provider:** RainbowKit (EIP-1193 compliant wallet management)
- **State Management:** `@tanstack/react-query` for deterministic asynchronous data fetching

**Testing & DevOps:**
- **Framework:** Hardhat `v2.22.x`
- **Testing:** Mocha/Chai (22 comprehensive integration & unit tests)
- **CI/CD:** GitHub Actions (ready), Vercel (Frontend edge deployment)

---

## 📁 Project Structure

```text
ZEKURE-CF/
├── contracts/
│   ├── ConfidentialCrowdfunding.sol     # Core protocol logic & escrow state machine
│   └── interfaces/
│       └── IConfidentialCrowdfunding.sol # ABI definitions & custom errors (EIP-844)
├── frontend/
│   ├── src/
│   │   ├── abis/                        # Compiled contract artifacts
│   │   ├── components/                  # React Presentation Layer
│   │   │   ├── campaign/                # Campaign lifecycle modules
│   │   │   └── layout/                  # Navigation & Wallet connection
│   │   ├── config/                      # Wagmi & Chain configuration constants
│   │   ├── hooks/                       # Custom RPC data-fetching hooks (`useContract`)
│   │   └── utils/                       # BigInt parsers and Web3 formatters
│   ├── index.html                       # Application entry point
│   └── vite.config.js                   # Bundler and build optimization config
├── scripts/
│   └── deploy.js                        # Deterministic deployment script (Hardhat)
├── test/
│   └── ConfidentialCrowdfunding.test.js # Test suite for protocol invariants
└── hardhat.config.js                    # EVM compilation & network routing
```

---

## 🚀 Key Features & Capabilities

1. **Zero-Knowledge Contributions:** Capital injections are mathematically proven valid without exposing the principal amount to network observers.
2. **Public Aggregate Verification:** While individual nodes are obfuscated, the root sum (`totalRaised`) remains deterministically verifiable by any RPC node.
3. **Algorithmic Milestone Escrow:** Capital release is rate-limited and bound to cryptographically approved state transitions, mitigating rug-pull vectors.
4. **Reversible Capital Flows (Refunds):** If a campaign fails to hit its initialization threshold (`goalAmount`) prior to `deadline`, the state machine unlocks, allowing LPs to execute `claimRefund()` directly.
5. **Regulatory View-Keys:** Built-in hooks for enterprise compliance, allowing legal entities to decrypt isolated sub-graphs of the transaction tree.
6. **Opt-In Transparency:** LPs retain the cryptographic autonomy to de-anonymize their specific commitments via the `revealContribution()` protocol.

---

## 🔒 Security Model & Threat Mitigation

- **Reentrancy Protection:** Strict adherence to the Checks-Effects-Interactions (CEI) pattern across all state-mutating functions.
- **Integer Overflow:** Natively handled by Solidity 0.8.x safe math operations.
- **Front-Running (MEV):** Addressed by ensuring that milestone approvals and contribution states are not susceptible to transaction ordering manipulation.
- **Access Control:** `msg.sender` validation is strictly enforced for sensitive operations (e.g., `approveMilestone`, `claimRefund`).

---

## 💻 Initialization & Deployment

```bash
# 1. Dependency Resolution
npm install && cd frontend && npm install --legacy-peer-deps

# 2. Local Blockchain Simulation
npx hardhat node

# 3. Contract Compilation & Deployment
npx hardhat run scripts/deploy.js --network localhost

# 4. Edge Node Initialization (Frontend)
cd frontend && npm run dev
```

*For staging environment deployment on Avalanche Fuji, configure the `.env` with a highly entropic `PRIVATE_KEY` and execute `--network fuji`.*

---
*Developed by Sreehari Perozhi for the Team1 India SpeedRun Hackathon.*
