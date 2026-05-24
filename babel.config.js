module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./'],
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        alias: {
          '@app': './src/app',
          '@core': './src/core',
          '@components': './src/app/components',
          '@screens': './src/app/screens',
          '@navigation': './src/app/navigation',
          '@theme': './src/app/theme',
          '@utils': './src/core/utils',
          '@config': './src/core/config',
          '@storage': './src/core/storage',
          '@chains': './src/core/chains',
          '@assets': './src/assets',
          '@polyfills': './src/polyfills',
        },
      },
    ],
    // Reanimated 必须放在最后
    'react-native-reanimated/plugin',
  ],
};
