/**
 * WalletConnect Types
 *
 * WalletConnect v2 相关类型定义
 */

// ============================================
// Session Types
// ============================================
export interface WCSession {
  topic: string;
  peerMeta: PeerMeta;
  namespaces: SessionNamespaces;
  expiry: number;
  acknowledged: boolean;
}

export interface PeerMeta {
  name: string;
  description: string;
  url: string;
  icons: string[];
}

export interface SessionNamespaces {
  [key: string]: {
    accounts: string[];
    methods: string[];
    events: string[];
    chains?: string[];
  };
}

// ============================================
// Proposal Types
// ============================================
export interface SessionProposal {
  id: number;
  params: {
    id: number;
    pairingTopic: string;
    expiry: number;
    requiredNamespaces: RequiredNamespaces;
    optionalNamespaces?: RequiredNamespaces;
    relays: { protocol: string }[];
    proposer: {
      publicKey: string;
      metadata: PeerMeta;
    };
  };
}

export interface RequiredNamespaces {
  [key: string]: {
    chains?: string[];
    methods: string[];
    events: string[];
  };
}

// ============================================
// Request Types
// ============================================
export interface SessionRequest {
  id: number;
  topic: string;
  params: {
    request: {
      method: string;
      params: unknown[];
    };
    chainId: string;
  };
}

// ============================================
// Event Types
// ============================================
export type WCEventType =
  | 'session_proposal'
  | 'session_request'
  | 'session_delete'
  | 'session_expire'
  | 'session_update';

export interface WCEvent {
  type: WCEventType;
  data: unknown;
}

// ============================================
// Connection State
// ============================================
export type WCConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

// ============================================
// Stored Session (for persistence)
// ============================================
export interface StoredWCSession {
  topic: string;
  peerName: string;
  peerUrl: string;
  peerIcon?: string;
  accounts: string[];
  chains: string[];
  expiry: number;
  connectedAt: number;
}

