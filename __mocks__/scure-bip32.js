class HDKey {
  static fromMasterSeed() {
    return new HDKey();
  }
  derive() {
    return this;
  }
  privateKey = new Uint8Array(32);
  publicKey = new Uint8Array(33);
}

module.exports = { HDKey };

