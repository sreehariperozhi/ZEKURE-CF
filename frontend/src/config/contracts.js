/**
 * Contract configuration
 * Update CONTRACT_ADDRESS after deploying to Fuji testnet
 */

// Default to localhost (Hardhat) — update after deployment
export const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

// Avalanche Fuji Testnet Chain ID
export const FUJI_CHAIN_ID = 43113;

// Campaign status enum mapping
export const CAMPAIGN_STATUS = {
  0: "Active",
  1: "Funded",
  2: "Failed",
  3: "Completed",
  4: "Cancelled",
};

export const CAMPAIGN_STATUS_COLORS = {
  0: "#22c55e", // green
  1: "#8b5cf6", // purple
  2: "#ef4444", // red
  3: "#06b6d4", // cyan
  4: "#6b7280", // gray
};

// Milestone status enum mapping
export const MILESTONE_STATUS = {
  0: "Pending",
  1: "Approved",
  2: "Released",
  3: "Rejected",
};

export const MILESTONE_STATUS_COLORS = {
  0: "#f59e0b", // amber
  1: "#3b82f6", // blue
  2: "#22c55e", // green
  3: "#ef4444", // red
};
