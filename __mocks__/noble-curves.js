module.exports = {
  secp256k1: {
    sign: () => ({ r: 0n, s: 0n, recovery: 0 }),
    verify: () => true,
    getPublicKey: () => new Uint8Array(33),
  },
};

