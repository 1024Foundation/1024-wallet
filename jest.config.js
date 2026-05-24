module.exports = {
  preset: 'react-native',
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  transformIgnorePatterns: [
    'node_modules/(?!(' +
      'react-native|' +
      '@react-native|' +
      '@react-navigation|' +
      'react-native-url-polyfill|' +
      'react-native-get-random-values|' +
      'react-native-gesture-handler|' +
      'react-native-reanimated|' +
      'react-native-safe-area-context|' +
      'react-native-screens|' +
      'react-native-paper|' +
      'react-native-vector-icons|' +
      'react-native-keychain|' +
      'react-native-mmkv|' +
      '@scure|' +
      '@noble' +
    ')/)',
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    // Polyfills 需要在真机环境中测试，不在 Jest 中测试
    '/src/polyfills/',
  ],
  setupFiles: ['./jest.setup.js'],
  moduleNameMapper: {
    '^@app/(.*)$': '<rootDir>/src/app/$1',
    '^@core/(.*)$': '<rootDir>/src/core/$1',
    '^@components/(.*)$': '<rootDir>/src/app/components/$1',
    '^@screens/(.*)$': '<rootDir>/src/app/screens/$1',
    '^@navigation/(.*)$': '<rootDir>/src/app/navigation/$1',
    '^@theme/(.*)$': '<rootDir>/src/app/theme/$1',
    '^@utils/(.*)$': '<rootDir>/src/core/utils/$1',
    '^@config/(.*)$': '<rootDir>/src/core/config/$1',
    '^@storage/(.*)$': '<rootDir>/src/core/storage/$1',
    '^@chains/(.*)$': '<rootDir>/src/core/chains/$1',
    '^@assets/(.*)$': '<rootDir>/src/core/assets/$1',
    '^@polyfills/(.*)$': '<rootDir>/src/polyfills/$1',
    // Mock @noble modules
    '^@noble/curves/(.*)$': '<rootDir>/__mocks__/noble-curves.js',
    '^@noble/hashes/(.*)$': '<rootDir>/__mocks__/noble-hashes.js',
    // Mock @scure modules
    '^@scure/bip32$': '<rootDir>/__mocks__/scure-bip32.js',
    '^@scure/bip39$': '<rootDir>/__mocks__/scure-bip39.js',
    '^@scure/bip39/wordlists/english\\.js$': '<rootDir>/__mocks__/scure-bip39-wordlist.js',
  },
};
