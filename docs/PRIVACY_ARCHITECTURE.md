# 🔐 Privacy Architecture — Confidential Crowdfunding

## How Privacy Is Achieved

### The Problem
Traditional crowdfunding platforms like Kickstarter/GoFundMe expose:
- Full list of backers (names or addresses)
- Exact contribution amounts per backer
- Contribution timestamps

This creates risks: social pressure, targeted scams, tax implications, and donor fatigue.

### Our Solution: Three-Layer Privacy

```
┌─────────────────────────────────────────────────────────┐
│  LAYER 1: PUBLIC DATA (Verifiable by Anyone)            │
│                                                         │
│  ✓ Campaign title, description, image                   │
│  ✓ Aggregate total raised (Σ all contributions)         │
│  ✓ Number of unique backers                             │
│  ✓ Milestone status (Pending/Approved/Released)         │
│  ✓ Campaign deadline and status                         │
│  ✗ Individual amounts are NOT visible                   │
│  ✗ Contributor addresses are NOT visible                │
└─────────────────────────────────────────────────────────┘
                         │
┌─────────────────────────────────────────────────────────┐
│  LAYER 2: ENCRYPTED DATA (eERC on-chain)                │
│                                                         │
│  • Each contribution amount encrypted with PHE          │
│    (Partially Homomorphic Encryption)                   │
│  • Encrypted amounts can be summed without decryption   │
│  • zk-SNARK proof verifies contribution validity        │
│  • Only encrypted ciphertext visible on-chain           │
└─────────────────────────────────────────────────────────┘
                         │
┌─────────────────────────────────────────────────────────┐
│  LAYER 3: COMPLIANCE ACCESS (View-Key Mechanism)        │
│                                                         │
│  • Campaign creator: can view their contributors        │
│  • Auditor: can generate full audit reports             │
│  • Contributor: can view own + opt-in reveal            │
│  • Platform owner: emergency access                     │
│  • Everyone else: BLOCKED                               │
└─────────────────────────────────────────────────────────┘
```

## Smart Contract Privacy Controls

### What the public sees:
```solidity
// Only aggregate data in events — NO contributor info
event ContributionReceived(
    uint256 indexed campaignId,
    uint256 newTotal,        // aggregate only
    uint256 backerCount,     // count only
    uint256 timestamp
);
```

### What contributors see (their own data):
```solidity
// Access-controlled: contributor can view own record
function getContribution(campaignId, contributor) external view
    // requires: msg.sender == contributor || creator || auditor || owner
```

### What auditors see (compliance):
```solidity
// Full audit report — auditor/owner only
function getAuditReport(campaignId) external view onlyAuditor
    returns (address[] contributors, uint256[] amounts, uint256[] timestamps)
```

## eERC Integration Path

### Current MVP (Hackathon)
- Privacy via **Solidity access modifiers** (private mappings)
- Contribution data stored in `mapping(uint256 => mapping(address => Contribution)) private contributions`
- Access enforced by `require()` checks on `msg.sender`

### Production (eERC)
- Replace native AVAX contributions with **eERC-wrapped tokens**
- Use `@avalabs/eerc-sdk` for client-side encryption before submission
- Contribution amounts encrypted with the campaign's public key
- Auditor can decrypt using their registered view-key via `AuditorManager`
- Aggregate computed homomorphically on-chain (no decryption needed)

```
[User Wallet] → eerc.encrypt(amount, campaignPubKey) → [Smart Contract]
                                                              │
                                        ┌─────────────────────┤
                                        │                     │
                                [Encrypted Storage]    [Public Aggregate]
                                        │                     │
                            [Auditor View-Key]        [Frontend Display]
                                        │
                                [Decrypted Report]
```

## Security Considerations

| Aspect | Implementation |
|--------|---------------|
| Contribution privacy | Private mapping + access control |
| Event leakage | Events contain ONLY aggregate data |
| Front-running | Standard Avalanche protections |
| Creator self-contribution | Blocked in contract |
| Refund integrity | Checks-effects-interactions pattern |
| Milestone sequential | `require(previous == Released)` |
| Reentrancy | Low-level call with state update first |
