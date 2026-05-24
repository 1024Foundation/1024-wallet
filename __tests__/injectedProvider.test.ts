/**
 * Injected Provider Verification Tests
 *
 * Locks in the structural invariants required by the
 * "DApp Browser Provider Compatibility" spec. These tests are pure-JS and
 * don't require React Native runtime — they just inspect the inject string.
 */

import { getInjectedScript, type InjectedInitState } from '../src/core/browser/injected';
import {
  LOGO_DATA_URI,
  SOLANA_1024CHAIN_ID,
  WALLET_NAME,
  WALLET_RDNS,
  WALLET_UA_SUFFIX,
  WALLET_VERSION,
} from '../src/assets/wallet1024Logo';

const baseState: InjectedInitState = {
  evmChainIdHex: '0x1',
  evmAccounts: ['0x1111111111111111111111111111111111111111'],
  svmAccounts: ['11111111111111111111111111111111'],
  svmCluster: 'mainnet',
  connectedOrigin: 'https://example.com',
  hasEvmAccount: true,
  hasSvmAccount: true,
};

describe('Injected Provider — task spec invariants', () => {
  const script = getInjectedScript(baseState);

  // ============================================
  // Brand assets
  // ============================================
  describe('Brand assets', () => {
    test('LOGO_DATA_URI is a base64 SVG', () => {
      expect(LOGO_DATA_URI.startsWith('data:image/svg+xml;base64,')).toBe(true);
      expect(LOGO_DATA_URI.length).toBeGreaterThan(80);
    });

    test('WALLET_RDNS is chain.1024.wallet', () => {
      expect(WALLET_RDNS).toBe('chain.1024.wallet');
    });

    test('WALLET_NAME is "1024 Wallet"', () => {
      expect(WALLET_NAME).toBe('1024 Wallet');
    });

    test('WALLET_VERSION is set', () => {
      expect(WALLET_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    });

    test('WALLET_UA_SUFFIX matches the required pattern', () => {
      expect(WALLET_UA_SUFFIX).toMatch(/^1024Wallet\/\d+\.\d+\.\d+ \(EVM\+SVM\)$/);
    });

    test('SOLANA_1024CHAIN_ID is solana:1024chain', () => {
      expect(SOLANA_1024CHAIN_ID).toBe('solana:1024chain');
    });
  });

  // ============================================
  // EVM provider invariants
  // ============================================
  describe('EVM provider script', () => {
    test('sets is1024 + is1024Wallet', () => {
      expect(script).toMatch(/\.is1024\s*=\s*true/);
      expect(script).toMatch(/\.is1024Wallet\s*=\s*true/);
    });

    test('does NOT set isMetaMask = true', () => {
      // No `isMetaMask = true` (case-sensitive)
      expect(script).not.toMatch(/isMetaMask\s*=\s*true/);
    });

    test('installs window.ethereum via Object.defineProperty (non-writable, non-configurable)', () => {
      // The lock helper sets writable: false / configurable: false; we just
      // check that the call goes through defineLocked which encodes those.
      expect(script).toMatch(/defineLocked\s*\(\s*window\s*,\s*['"]ethereum['"]/);
    });

    test('rejects eth_sign outright', () => {
      expect(script).toMatch(/eth_sign is deprecated/i);
    });

    test('guards against iframe injection (top === self check)', () => {
      expect(script).toMatch(/window\.top\s*!==\s*window\.self/);
    });
  });

  // ============================================
  // SVM provider invariants
  // ============================================
  describe('SVM provider script', () => {
    test('sets is1024', () => {
      // Both providers set is1024; ensure both are present (>= 2 matches)
      const matches = script.match(/\.is1024\s*=\s*true/g) ?? [];
      expect(matches.length).toBeGreaterThanOrEqual(2);
    });

    test('does NOT set isPhantom = true', () => {
      expect(script).not.toMatch(/isPhantom\s*=\s*true/);
    });

    test('installs window.solana via lock helper', () => {
      expect(script).toMatch(/defineLocked\s*\(\s*window\s*,\s*['"]solana['"]/);
    });

    test('supportsTransactionVersions includes legacy + 0', () => {
      expect(script).toMatch(/supportedTransactionVersions:\s*\['legacy',\s*0\]/);
    });
  });

  // ============================================
  // EIP-6963 invariants
  // ============================================
  describe('EIP-6963 announce', () => {
    test('dispatches eip6963:announceProvider', () => {
      expect(script).toMatch(/eip6963:announceProvider/);
    });

    test('listens for eip6963:requestProvider', () => {
      expect(script).toMatch(/eip6963:requestProvider/);
    });

    test('embeds rdns = chain.1024.wallet', () => {
      expect(script).toMatch(/"chain\.1024\.wallet"/);
    });

    test('embeds wallet name', () => {
      expect(script).toMatch(/"1024 Wallet"/);
    });
  });

  // ============================================
  // Wallet Standard invariants
  // ============================================
  describe('Solana Wallet Standard', () => {
    test('dispatches wallet-standard:register-wallet', () => {
      expect(script).toMatch(/wallet-standard:register-wallet/);
    });

    test('listens for wallet-standard:app-ready', () => {
      expect(script).toMatch(/wallet-standard:app-ready/);
    });

    test('chains include solana:1024chain', () => {
      expect(script).toMatch(/['"]solana:1024chain['"]/);
    });

    test('chains include solana:mainnet and solana:devnet', () => {
      expect(script).toMatch(/['"]solana:mainnet['"]/);
      expect(script).toMatch(/['"]solana:devnet['"]/);
    });

    test('declares standard:connect, signMessage, signTransaction, signAndSendTransaction features', () => {
      expect(script).toMatch(/standard:connect/);
      expect(script).toMatch(/standard:disconnect/);
      expect(script).toMatch(/standard:events/);
      expect(script).toMatch(/solana:signMessage/);
      expect(script).toMatch(/solana:signTransaction/);
      expect(script).toMatch(/solana:signAndSendTransaction/);
    });
  });

  // ============================================
  // Unified namespace invariants
  // ============================================
  describe('window.tenTwentyFour namespace', () => {
    test('installed via defineLocked', () => {
      expect(script).toMatch(/defineLocked\s*\(\s*window\s*,\s*['"]tenTwentyFour['"]/);
    });

    test('aggregates ethereum + solana references', () => {
      expect(script).toMatch(/ethereum:\s*evm/);
      expect(script).toMatch(/solana:\s*svm/);
    });

    test('embeds version constant', () => {
      expect(script).toContain(`"${WALLET_VERSION}"`);
    });
  });

  // ============================================
  // Bootstrap state
  // ============================================
  describe('Bootstrap', () => {
    test('seeds EVM init state from connected origin', () => {
      // chainIdHex appears in the bootstrap block as a JSON string
      expect(script).toContain('"0x1"');
      // accounts[0] embedded
      expect(script).toContain('"0x1111111111111111111111111111111111111111"');
    });

    test('seeds Solana init state with trusted: true for connected origin', () => {
      // svm bootstrap explicitly carries trusted: true when state has account+origin
      expect(script).toMatch(/"trusted":\s*true/);
      expect(script).toContain('"cluster":"mainnet"');
    });

    test('disconnected origin yields empty accounts', () => {
      const disconnectedState: InjectedInitState = {
        ...baseState,
        connectedOrigin: null,
      };
      const s = getInjectedScript(disconnectedState);
      // EVM init block falls back to accounts: []
      expect(s).toMatch(/"accounts":\[\]/);
    });
  });
});
