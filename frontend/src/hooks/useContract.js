import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { hardhat } from 'wagmi/chains';
import ABI from '../abis/ConfidentialCrowdfunding.json';
import { CONTRACT_ADDRESS } from '../config/contracts';

// Force reads to hardhat chain for local dev. Change to avalancheFuji.id for testnet.
const READ_CHAIN_ID = hardhat.id;

/**
 * Hook to read campaign count
 */
export function useCampaignCount() {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: 'getCampaignCount',
    chainId: READ_CHAIN_ID,
  });
}

/**
 * Hook to read a single campaign by ID
 */
export function useCampaign(campaignId) {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: 'getCampaign',
    args: campaignId ? [BigInt(campaignId)] : undefined,
    chainId: READ_CHAIN_ID,
    query: {
      enabled: !!campaignId,
    },
  });
}

/**
 * Hook to read milestones for a campaign
 */
export function useMilestones(campaignId) {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: 'getMilestones',
    args: campaignId ? [BigInt(campaignId)] : undefined,
    chainId: READ_CHAIN_ID,
    query: {
      enabled: !!campaignId,
    },
  });
}

/**
 * Hook to get active campaign IDs
 */
export function useActiveCampaigns() {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: 'getActiveCampaigns',
    chainId: READ_CHAIN_ID,
  });
}

/**
 * Hook to check if user has contributed
 */
export function useHasContributed(campaignId, userAddress) {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: 'hasUserContributed',
    args: campaignId && userAddress ? [BigInt(campaignId), userAddress] : undefined,
    chainId: READ_CHAIN_ID,
    query: {
      enabled: !!(campaignId && userAddress),
    },
  });
}

/**
 * Hook to write to the contract (contribute, create campaign, etc.)
 */
export function useContractWrite() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  return {
    writeContract,
    hash,
    isPending,
    isConfirming,
    isSuccess,
    error,
    contractConfig: {
      address: CONTRACT_ADDRESS,
      abi: ABI,
    },
  };
}
