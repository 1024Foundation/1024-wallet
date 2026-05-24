module.exports = {
  keccak_256: () => new Uint8Array(32),
  sha256: () => new Uint8Array(32),
  pbkdf2: () => new Uint8Array(32),
  pbkdf2Async: () => Promise.resolve(new Uint8Array(32)),
  hmac: () => new Uint8Array(32),
  bytesToHex: () => '00',
  hexToBytes: () => new Uint8Array(),
};

