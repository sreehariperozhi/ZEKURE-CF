# 🎬 Demo Script — Confidential Crowdfunding (5 min)

## Setup Before Demo
1. MetaMask installed with Hardhat network (chain 31337, RPC http://127.0.0.1:8545)
2. Import Hardhat Account #0: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
3. Import Hardhat Account #1: `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d`
4. Local node running: `npx hardhat node`
5. Contracts deployed: `npx hardhat run scripts/deploy.js --network localhost`
6. Frontend running: `cd frontend && npm run dev`

---

## Script (5 minutes)

### 🕐 Minute 1: The Problem (30s)
> "Traditional crowdfunding exposes everything — who backed, how much, when.
> This creates real privacy risks. What if you could fund causes you believe in
> without the world knowing?"

### 🕐 Minute 1.5: The Solution (30s)
- Show the landing page hero section
- Point out: "Privacy on Avalanche · eERC Powered"
- Highlight the gradient title: "Confidential Crowdfunding"
> "We use Avalanche's eERC — Encrypted ERC-20 — to encrypt every contribution
> on-chain. The aggregate total is public, but individual amounts are hidden."

### 🕐 Minute 2-3: Live Demo (60s)
1. **Connect MetaMask** → Account #0 (deployer)
2. **Browse campaigns** → Show 2 sample campaigns with images
3. **Click "Build a Privacy-First Social Platform"**
4. Show the **Privacy Shield** info box
5. Show milestones: Research → Core Dev → Beta Launch

### 🕐 Minute 3-4: Contribute Privately (60s)
1. **Switch to Account #1** in MetaMask (different user)
2. Click **"🔒 Contribute Privately"**
3. Enter `2` AVAX → Click **"Send Encrypted Contribution"**
4. Wait for tx confirmation
5. Show the **live counter update**: Total goes from 0 to 2 AVAX
6. Point out: **"Notice — no contributor address or amount shown publicly"**

### 🕐 Minute 4-5: Privacy Proof + Milestones (60s)
1. **Switch back to Account #0** (campaign creator)
2. Show that creator CAN see contributions (view-key access)
3. **Approve Milestone 1** → "Research & Design"
4. **Release Funds** → 20% of total
5. Show milestone status change to "Released ✓"
6. Final slide: Architecture diagram from PRIVACY_ARCHITECTURE.md

### 🎤 Closing
> "Confidential Crowdfunding proves you can have privacy AND transparency.
> Contributions are encrypted with eERC, totals are verifiable,
> and auditors get compliance access via view-keys.
> Built on Avalanche for Team1 India SpeedRun."

---

## Backup Talking Points
- **"How is the total still accurate if amounts are encrypted?"**
  → Partially Homomorphic Encryption allows addition without decryption
- **"What about KYC/AML compliance?"**
  → Auditor view-key mechanism — authorized auditors can decrypt all contributions
- **"Can contributors choose to be public?"**
  → Yes! Opt-in reveal toggle — contributors can make their pledge public voluntarily
