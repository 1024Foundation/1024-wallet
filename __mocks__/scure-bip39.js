module.exports = {
  generateMnemonic: () => 'test test test test test test test test test test test junk',
  mnemonicToSeedSync: () => new Uint8Array(64),
  validateMnemonic: () => true,
};

