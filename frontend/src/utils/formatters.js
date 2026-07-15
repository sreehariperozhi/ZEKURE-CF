/**
 * Utility formatters for the Confidential Crowdfunding platform
 */

/**
 * Format wei to AVAX with specified decimal places
 */
export function formatAvax(weiValue, decimals = 4) {
  if (!weiValue) return "0";
  const value = Number(weiValue) / 1e18;
  return value.toFixed(decimals);
}

/**
 * Parse AVAX string to wei (BigInt)
 */
export function parseAvax(avaxString) {
  const value = parseFloat(avaxString);
  return BigInt(Math.floor(value * 1e18));
}

/**
 * Format a unix timestamp to readable date
 */
export function formatDate(timestamp) {
  if (!timestamp) return "N/A";
  const date = new Date(Number(timestamp) * 1000);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Format a unix timestamp to relative time (e.g., "3 days left")
 */
export function formatTimeLeft(deadline) {
  if (!deadline) return "N/A";
  const now = Date.now() / 1000;
  const diff = Number(deadline) - now;

  if (diff <= 0) return "Ended";

  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);

  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h left`;
  return "< 1h left";
}

/**
 * Calculate funding percentage
 */
export function fundingPercentage(raised, goal) {
  if (!goal || Number(goal) === 0) return 0;
  return Math.min(100, (Number(raised) / Number(goal)) * 100);
}

/**
 * Truncate address for display (0x1234...5678)
 */
export function truncateAddress(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Format large numbers with K/M suffix
 */
export function formatCompact(num) {
  const n = Number(num);
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toString();
}
