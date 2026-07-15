/**
 * @title Deploy Confidential Crowdfunding
 * @description Deploys the ConfidentialCrowdfunding contract to the configured network
 *
 * Usage:
 *   npx hardhat run scripts/deploy.js --network fuji
 *   npx hardhat run scripts/deploy.js --network hardhat
 */

const hre = require("hardhat");

async function main() {
  console.log("╔══════════════════════════════════════════════════════════╗");
  console.log("║   🔒 Confidential Crowdfunding — Deployment Script     ║");
  console.log("║   Privacy-Preserving Fundraising on Avalanche          ║");
  console.log("╚══════════════════════════════════════════════════════════╝");
  console.log("");

  const [deployer] = await hre.ethers.getSigners();
  console.log("📋 Deployer address:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Deployer balance:", hre.ethers.formatEther(balance), "AVAX");
  console.log("");

  // Use deployer as auditor for hackathon MVP
  // In production, this would be a separate compliance address
  const auditorAddress = deployer.address;
  console.log("🔍 Auditor address:", auditorAddress);
  console.log("");

  // Deploy the contract
  console.log("🚀 Deploying ConfidentialCrowdfunding...");
  const ConfidentialCrowdfunding = await hre.ethers.getContractFactory(
    "ConfidentialCrowdfunding"
  );
  const crowdfunding = await ConfidentialCrowdfunding.deploy(auditorAddress);

  await crowdfunding.waitForDeployment();
  const contractAddress = await crowdfunding.getAddress();

  console.log("");
  console.log("✅ ConfidentialCrowdfunding deployed to:", contractAddress);
  console.log("");

  // Create a sample campaign for demo purposes
  console.log("📝 Creating sample campaign...");
  const tx = await crowdfunding.createCampaign(
    "Build a Privacy-First Social Platform",
    "We're building a social media platform where your data belongs to you. Using zero-knowledge proofs and end-to-end encryption, we'll create a space where you can connect without surveillance. Help us make privacy accessible to everyone.",
    "https://images.unsplash.com/photo-1639762681485-074b7f938ba0",
    hre.ethers.parseEther("10"), // 10 AVAX goal
    30, // 30 days
    ["Research & Design", "Core Development", "Beta Launch"],
    [
      "Complete user research and protocol design",
      "Build core encryption layer and smart contracts",
      "Launch beta with 1000 early adopters",
    ],
    [2000, 5000, 3000] // 20%, 50%, 30%
  );

  await tx.wait();
  console.log("✅ Sample campaign created (ID: 1)");
  console.log("");

  // Create second sample campaign
  console.log("📝 Creating second sample campaign...");
  const tx2 = await crowdfunding.createCampaign(
    "Decentralized Disaster Relief Fund",
    "A transparent, privacy-preserving disaster relief fund where donors remain anonymous but fund allocation is publicly verifiable. Milestone-based releases ensure funds reach victims efficiently.",
    "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6",
    hre.ethers.parseEther("25"), // 25 AVAX goal
    60, // 60 days
    ["Emergency Response", "Rebuilding Phase", "Long-term Recovery", "Community Programs"],
    [
      "Immediate emergency supplies and shelter",
      "Infrastructure rebuilding and housing",
      "Economic recovery and job programs",
      "Community development and prevention",
    ],
    [3000, 3000, 2500, 1500] // 30%, 30%, 25%, 15%
  );

  await tx2.wait();
  console.log("✅ Second sample campaign created (ID: 2)");
  console.log("");

  // Summary
  console.log("╔══════════════════════════════════════════════════════════╗");
  console.log("║                   DEPLOYMENT SUMMARY                    ║");
  console.log("╠══════════════════════════════════════════════════════════╣");
  console.log(`║  Contract:  ${contractAddress}  ║`);
  console.log(`║  Network:   ${hre.network.name.padEnd(42)}║`);
  console.log(`║  Deployer:  ${deployer.address}  ║`);
  console.log(`║  Auditor:   ${auditorAddress}  ║`);
  console.log(`║  Campaigns: 2 sample campaigns created              ║`);
  console.log("╚══════════════════════════════════════════════════════════╝");
  console.log("");
  console.log("📌 Next steps:");
  console.log("   1. Copy the contract address above");
  console.log("   2. Update frontend/src/config/contracts.js");
  console.log("   3. Run the frontend: cd frontend && npm run dev");
  console.log("");

  // Save deployment info to file
  const fs = require("fs");
  const deploymentInfo = {
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
    contract: contractAddress,
    deployer: deployer.address,
    auditor: auditorAddress,
    timestamp: new Date().toISOString(),
    sampleCampaigns: [1, 2],
  };

  fs.writeFileSync(
    "deployment.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("💾 Deployment info saved to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
