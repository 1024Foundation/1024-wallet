/**
 * Crypto Module Export
 *
 * 加密工具模块
 */

export { KeyVault, keyVault } from './KeyVault';
export type { VaultStatus, KeyVaultState } from './KeyVault';
export { HDWallet } from './HDWallet';
export type { DerivedAccount } from './HDWallet';
export { encryptData, decryptData, deriveEncryptionKey } from './encryption';
export {
  signPersonalMessage,
  signTypedDataV4,
  previewPersonalMessage,
  previewTypedData,
  bytesToHexString,
  type TypedDataV4,
} from './evmSigner';
export {
  signMessage as signSvmMessage,
  signTransaction as signSvmTransaction,
  signTransactionBase64 as signSvmTransactionBase64,
  signAndSendTransactionBase64 as signAndSendSvmTransactionBase64,
  previewTransactionBase64 as previewSvmTransactionBase64,
  type TxPreview as SvmTxPreview,
} from './svmSigner';

