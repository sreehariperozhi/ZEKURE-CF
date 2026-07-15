import { http } from 'wagmi';
import { avalancheFuji, hardhat } from 'wagmi/chains';
import { getDefaultConfig } from '@rainbow-me/rainbowkit';

/**
 * Wagmi + RainbowKit configuration
 * Supports local Hardhat (default for dev) and Avalanche Fuji testnet
 */
export const config = getDefaultConfig({
  appName: 'Confidential Crowdfunding',
  projectId: 'confidential-crowdfunding-demo',
  chains: [hardhat, avalancheFuji],
  transports: {
    [hardhat.id]: http('http://127.0.0.1:8545'),
    [avalancheFuji.id]: http('https://api.avax-test.network/ext/bc/C/rpc'),
  },
});
