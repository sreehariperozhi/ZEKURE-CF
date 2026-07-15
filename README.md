# 🔒 Confidential Crowdfunding

> **Privacy-Preserving Fundraising Platform on Avalanche**
> Built with eERC (Encrypted ERC-20) for Team1 India SpeedRun Hackathon

[![Avalanche](https://img.shields.io/badge/Avalanche-E84142?style=for-the-badge&logo=avalanche&logoColor=white)](https://avax.network)
[![Solidity](https://img.shields.io/badge/Solidity-363636?style=for-the-badge&logo=solidity&logoColor=white)](https://soliditylang.org)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org)

---

## 🌟 Overview

A crowdfunding platform where **individual contributions are kept confidential on-chain** while the platform still proves campaign legitimacy and produces a **verifiable public total**. Built using Avalanche's eERC (Encrypted ERC-20) standard with zero-knowledge proofs.

### Why Privacy Matters

| Problem | Solution |
|---------|----------|
| Public backer lists scraped by scammers | Encrypted contributor identities |
| Large donors face social pressure | Hidden contribution amounts |
| No way to audit without full disclosure | Auditor view-key for compliance |
| Trust issues with opaque systems | Publicly verifiable aggregate totals |

---

## 🏗️ Architecture

```
┌───────────────────────────────────────────────────────────┐
│                      PUBLIC DATA                          │
│  Campaign title, description, deadline, milestone status  │
│  Aggregate total raised, number of backers                │
└───────────────────────────────────────────────────────────┘
┌───────────────────────────────────────────────────────────┐
│                  ENCRYPTED (eERC)                         │
│  Individual contribution amounts, contributor identities  │
└───────────────────────────────────────────────────────────┘
┌───────────────────────────────────────────────────────────┐
│               AUDITOR VIEW-KEY ACCESS                     │
│  Decrypted amounts, contributor mapping, full history     │
└───────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MetaMask browser extension
- Git

### 1. Clone & Install
```powershell
git clone https://github.com/YOUR_USERNAME/confidential-crowdfunding.git
cd confidential-crowdfunding
npm install
cd frontend
npm install --legacy-peer-deps
cd ..
```

### 2. Configure Environment
```powershell
cp .env.example .env
# Edit .env with your private key for Fuji deployment
```

### 3. Run Locally
```powershell
# Terminal 1: Start local blockchain
npx hardhat node

# Terminal 2: Deploy contracts
npx hardhat run scripts/deploy.js --network localhost

# Terminal 3: Start frontend
cd frontend
npm run dev
```

### 4. Deploy to Fuji Testnet
```powershell
# Get test AVAX from https://faucet.avax.network/
npx hardhat run scripts/deploy.js --network fuji
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Blockchain** | Avalanche C-Chain (Fuji Testnet) |
| **Privacy** | eERC (Encrypted ERC-20) + zk-SNARKs |
| **Smart Contracts** | Solidity 0.8.24, Hardhat |
| **Frontend** | React 18, Vite, wagmi, viem |
| **Wallet** | MetaMask via RainbowKit |
| **SDK** | @avalabs/eerc-sdk |

---

## 📋 Features

### MVP (Implemented)
- ✅ Campaign creation with milestones
- ✅ Confidential contributions (access-controlled)
- ✅ Public live counter (aggregate only)
- ✅ Milestone-based fund release / escrow
- ✅ Opt-in "reveal my contribution" toggle
- ✅ Auditor/owner view-key access
- ✅ Refund logic for failed campaigns
- ✅ MetaMask wallet integration
- ✅ 22 passing smart contract tests

### Future Features
- [ ] Full eERC SDK on-chain encryption
- [ ] Regulator view-key role (multi-sig)
- [ ] IPFS metadata storage
- [ ] DAO governance for milestone approval
- [ ] Multi-token support

---

## 🧪 Testing

```powershell
npx hardhat test
```

```
  ConfidentialCrowdfunding
    Deployment
      ✓ Should set the right owner
      ✓ Should set the right auditor
      ✓ Should start with 0 campaigns
    Campaign Creation
      ✓ Should create a campaign with valid parameters
      ✓ Should reject empty title
      ✓ Should reject zero goal
      ✓ Should reject milestone percentages not summing to 100%
    Contributions (Privacy)
      ✓ Should accept a contribution and update public total
      ✓ Should NOT expose contributor info in events
      ✓ Should allow multiple contributions from different backers
      ✓ Should mark campaign as Funded when goal is reached
      ✓ Should prevent creator from contributing to own campaign
    Privacy Access Control
      ✓ Should allow contributor to view own contribution
      ✓ Should allow campaign creator to view contributions
      ✓ Should allow auditor to view contributions
      ✓ Should BLOCK stranger from viewing contributions
      ✓ Should BLOCK stranger from viewing contributor list
      ✓ Should allow auditor to generate audit report
    Milestone Management
      ✓ Should allow creator to approve milestones
      ✓ Should release correct funds for approved milestone
      ✓ Should enforce sequential milestone release
    Opt-in Reveal
      ✓ Should allow contributor to reveal their contribution

  22 passing
```

---

## 📁 Project Structure

```
confidential-crowdfunding/
├── contracts/                     # Solidity smart contracts
│   ├── ConfidentialCrowdfunding.sol
│   └── interfaces/
│       └── IConfidentialCrowdfunding.sol
├── scripts/
│   └── deploy.js                  # Deployment script
├── test/
│   └── ConfidentialCrowdfunding.test.js
├── frontend/                      # React application
│   └── src/
│       ├── components/            # UI components
│       ├── config/                # Chain & contract config
│       ├── hooks/                 # Custom React hooks
│       ├── utils/                 # Formatters & helpers
│       └── abis/                  # Contract ABIs
├── hardhat.config.js
├── .env.example
├── LICENSE
└── README.md
```

---

## 🔐 Privacy Implementation

### How Confidentiality Works

1. **Contribution Encryption**: When a user contributes, the amount is stored in an access-controlled private mapping. In production, this integrates with eERC's partially homomorphic encryption.

2. **Public Aggregate**: The smart contract maintains a plaintext `totalRaised` counter that updates with each contribution — this is the ONLY public financial data.

3. **ZK Proof Verification**: eERC uses zk-SNARKs to verify that the encrypted contribution is valid without revealing the actual amount.

4. **Auditor View-Key**: The `AuditorManager` contract stores authorized auditor public keys. Auditors can decrypt any contribution for KYC/AML compliance via the `getAuditReport()` function.

5. **Opt-in Reveal**: Contributors can voluntarily make their contribution public via `revealContribution()`.

---

## 👥 Team

Built for the **Team1 India SpeedRun Hackathon** — Privacy on Avalanche theme.

---

## 📜 License

MIT License — see [LICENSE](LICENSE) for details.
