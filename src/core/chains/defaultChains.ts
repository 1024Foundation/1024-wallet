/**
 * Default Chains Configuration
 *
 * 默认支持的链配置
 */

import type { EVMChainConfig, SVMChainConfig } from './types';

// ============================================
// EVM Chains
// ============================================

export const ethereumMainnet: EVMChainConfig = {
  id: 'eip155:1',
  chainId: 1,
  name: 'Ethereum Mainnet',
  shortName: 'ETH',
  family: 'EVM',
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: [
    'https://eth.llamarpc.com',
    'https://rpc.ankr.com/eth',
    'https://ethereum.publicnode.com',
  ],
  blockExplorers: [
    { name: 'Etherscan', url: 'https://etherscan.io' },
  ],
  testnet: false,
  enabled: true,
  color: '#627EEA',
};

export const ethereumSepolia: EVMChainConfig = {
  id: 'eip155:11155111',
  chainId: 11155111,
  name: 'Ethereum Sepolia',
  shortName: 'SEP',
  family: 'EVM',
  nativeCurrency: {
    name: 'Sepolia Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: [
    'https://rpc.sepolia.org',
    'https://ethereum-sepolia.publicnode.com',
  ],
  blockExplorers: [
    { name: 'Etherscan', url: 'https://sepolia.etherscan.io' },
  ],
  testnet: true,
  enabled: true,
  color: '#627EEA',
};

export const polygon: EVMChainConfig = {
  id: 'eip155:137',
  chainId: 137,
  name: 'Polygon',
  shortName: 'MATIC',
  family: 'EVM',
  nativeCurrency: {
    name: 'MATIC',
    symbol: 'MATIC',
    decimals: 18,
  },
  rpcUrls: [
    'https://polygon-rpc.com',
    'https://rpc.ankr.com/polygon',
  ],
  blockExplorers: [
    { name: 'PolygonScan', url: 'https://polygonscan.com' },
  ],
  testnet: false,
  enabled: true,
  color: '#8247E5',
};

export const arbitrum: EVMChainConfig = {
  id: 'eip155:42161',
  chainId: 42161,
  name: 'Arbitrum One',
  shortName: 'ARB',
  family: 'EVM',
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: [
    'https://arb1.arbitrum.io/rpc',
    'https://rpc.ankr.com/arbitrum',
  ],
  blockExplorers: [
    { name: 'Arbiscan', url: 'https://arbiscan.io' },
  ],
  testnet: false,
  enabled: true,
  color: '#28A0F0',
};

export const optimism: EVMChainConfig = {
  id: 'eip155:10',
  chainId: 10,
  name: 'Optimism',
  shortName: 'OP',
  family: 'EVM',
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: [
    'https://mainnet.optimism.io',
    'https://rpc.ankr.com/optimism',
  ],
  blockExplorers: [
    { name: 'Optimistic Etherscan', url: 'https://optimistic.etherscan.io' },
  ],
  testnet: false,
  enabled: true,
  color: '#FF0420',
};

export const base: EVMChainConfig = {
  id: 'eip155:8453',
  chainId: 8453,
  name: 'Base',
  shortName: 'BASE',
  family: 'EVM',
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: [
    'https://mainnet.base.org',
    'https://base.publicnode.com',
  ],
  blockExplorers: [
    { name: 'Basescan', url: 'https://basescan.org' },
  ],
  testnet: false,
  enabled: true,
  color: '#0052FF',
};

export const bsc: EVMChainConfig = {
  id: 'eip155:56',
  chainId: 56,
  name: 'BNB Smart Chain',
  shortName: 'BSC',
  family: 'EVM',
  nativeCurrency: {
    name: 'BNB',
    symbol: 'BNB',
    decimals: 18,
  },
  rpcUrls: [
    'https://bsc-dataseed.binance.org',
    'https://rpc.ankr.com/bsc',
  ],
  blockExplorers: [
    { name: 'BscScan', url: 'https://bscscan.com' },
  ],
  testnet: false,
  enabled: true,
  color: '#F0B90B',
};

export const avalanche: EVMChainConfig = {
  id: 'eip155:43114',
  chainId: 43114,
  name: 'Avalanche C-Chain',
  shortName: 'AVAX',
  family: 'EVM',
  nativeCurrency: {
    name: 'Avalanche',
    symbol: 'AVAX',
    decimals: 18,
  },
  rpcUrls: [
    'https://api.avax.network/ext/bc/C/rpc',
    'https://avalanche.public-rpc.com',
  ],
  blockExplorers: [
    { name: 'Snowtrace', url: 'https://snowtrace.io' },
  ],
  testnet: false,
  enabled: true,
  color: '#E84142',
};

export const arbitrumSepolia: EVMChainConfig = {
  id: 'eip155:421614',
  chainId: 421614,
  name: 'Arbitrum Sepolia',
  shortName: 'ARB-SEP',
  family: 'EVM',
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: [
    'https://sepolia-rollup.arbitrum.io/rpc',
  ],
  blockExplorers: [
    { name: 'Arbiscan', url: 'https://sepolia.arbiscan.io' },
  ],
  testnet: true,
  enabled: true,
  color: '#28A0F0',
};

// ============================================
// SVM Chains (Solana-like)
// ============================================

export const solanaMainnet: SVMChainConfig = {
  id: 'solana:mainnet',
  name: 'Solana Mainnet',
  shortName: 'SOL',
  family: 'SVM',
  cluster: 'mainnet-beta',
  nativeCurrency: {
    name: 'SOL',
    symbol: 'SOL',
    decimals: 9,
  },
  rpcUrls: [
    'https://api.mainnet-beta.solana.com',
  ],
  wsUrl: 'wss://api.mainnet-beta.solana.com',
  blockExplorers: [
    { name: 'Solscan', url: 'https://solscan.io' },
    { name: 'Solana Explorer', url: 'https://explorer.solana.com' },
  ],
  testnet: false,
  enabled: true,
  color: '#14F195',
};

export const solanaDevnet: SVMChainConfig = {
  id: 'solana:devnet',
  name: 'Solana Devnet',
  shortName: 'SOL-DEV',
  family: 'SVM',
  cluster: 'devnet',
  nativeCurrency: {
    name: 'SOL',
    symbol: 'SOL',
    decimals: 9,
  },
  rpcUrls: [
    'https://api.devnet.solana.com',
  ],
  wsUrl: 'wss://api.devnet.solana.com',
  blockExplorers: [
    { name: 'Solscan', url: 'https://solscan.io?cluster=devnet' },
    { name: 'Solana Explorer', url: 'https://explorer.solana.com?cluster=devnet' },
  ],
  testnet: true,
  enabled: true,
  color: '#14F195',
};

// ============================================
// 1024 Chain (Agave Fork - SVM Compatible)
// ============================================

export const chain1024Testnet: SVMChainConfig = {
  id: '1024:testnet',
  name: '1024 Chain Testnet',
  shortName: '1024-TEST',
  family: 'SVM',
  cluster: 'custom',
  nativeCurrency: {
    name: '1024',
    symbol: '1024',
    decimals: 9,
  },
  rpcUrls: [
    'https://testnet-rpc.1024chain.com/rpc/',
  ],
  blockExplorers: [
    { name: '1024 Explorer', url: 'https://testnet-scan.1024chain.com' },
  ],
  testnet: true,
  enabled: true,
  color: '#4CF8F0', // 使用 1024 品牌青色
};

// 1024 Chain Mainnet (预留)
export const chain1024Mainnet: SVMChainConfig = {
  id: '1024:mainnet',
  name: '1024 Chain',
  shortName: '1024',
  family: 'SVM',
  cluster: 'custom',
  nativeCurrency: {
    name: '1024',
    symbol: '1024',
    decimals: 9,
  },
  rpcUrls: [
    // TODO: 主网 RPC
  ],
  blockExplorers: [
    // TODO: 主网浏览器
  ],
  testnet: false,
  enabled: false, // 暂未启用
  color: '#4CF8F0',
};

// ============================================
// Default Chain Lists
// ============================================

export const DEFAULT_EVM_CHAINS: EVMChainConfig[] = [
  ethereumMainnet,
  ethereumSepolia,
  polygon,
  arbitrum,
  arbitrumSepolia,
  optimism,
  base,
  bsc,
  avalanche,
];

export const DEFAULT_SVM_CHAINS: SVMChainConfig[] = [
  solanaMainnet,
  solanaDevnet,
  chain1024Testnet,
  chain1024Mainnet,
];

export const ALL_DEFAULT_CHAINS = [
  ...DEFAULT_EVM_CHAINS,
  ...DEFAULT_SVM_CHAINS,
];

