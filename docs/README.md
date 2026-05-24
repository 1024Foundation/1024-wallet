# Wallet1024 - Web3 钱包开发文档

> 一个支持 EVM、Solana 和 1024Chain 的非托管 React Native Web3 钱包

## 快速开始

### 环境要求

- Node.js 20 LTS（使用 `nvm use` 自动切换）
- Yarn（包管理器）
- Xcode 15+（iOS 开发）
- Android Studio + JDK 17（Android 开发）
- CocoaPods（iOS 依赖管理）

### 安装与运行

```bash
# 1. 进入项目目录
cd Wallet1024

# 2. 安装依赖
yarn install

# 3. iOS - 安装 CocoaPods 依赖
cd ios && bundle install && bundle exec pod install && cd ..

# 4. 运行 iOS
yarn ios

# 5. 运行 Android
yarn android
```

### 开发命令

```bash
# 启动 Metro bundler
yarn start

# 运行测试
yarn test

# 代码检查
yarn lint

# 类型检查
yarn typecheck

# 格式化代码
yarn format
```

## 项目结构

```
/Wallet1024
  /android                 # Android 原生代码
  /ios                     # iOS 原生代码
  /docs                    # 项目文档
    CURSOR_SPEC.md         # 总设计文档
    PROGRESS.md            # 施工进度追踪
  /src
    /app                   # UI 层
      App.tsx
      navigation/          # 导航配置
      theme/               # 主题系统
      screens/             # 页面组件
      components/          # 通用组件
    /core                  # 核心业务逻辑（独立于 UI）
      config/              # 链配置、Token 列表
      storage/             # 本地存储
      security/            # 安全相关
      keyvault/            # 密钥管理
      accounts/            # 账户管理
      chains/              # 链适配层
        evm/               # EVM 适配器
        solana/            # Solana 适配器
        chain1024/         # 1024Chain 适配器
      tx/                  # 交易引擎
      assets/              # 资产引擎
      dapp/                # dApp 连接
        webview/           # WebView Provider
        walletconnect/     # WalletConnect
        mwa/               # Solana Mobile Wallet Adapter
    /polyfills             # Web3 运行时 polyfills
  /\_\_tests\_\_           # 测试文件
```

## 支持的链

| 链 | 类型 | 状态 |
|---|---|---|
| Ethereum Mainnet | EVM | ✅ 计划中 |
| Ethereum Sepolia | EVM | ✅ 计划中 |
| Solana Mainnet | SVM | ✅ 计划中 |
| Solana Devnet | SVM | ✅ 计划中 |
| 1024Chain | SVM (agave fork) | ✅ 计划中 |

## 技术栈

- **框架**: React Native 0.83.0 (Bare CLI)
- **语言**: TypeScript (strict)
- **状态管理**: Zustand
- **请求缓存**: TanStack Query
- **本地存储**: MMKV
- **安全存储**: react-native-keychain
- **加密**: react-native-quick-crypto (JSI)
- **导航**: React Navigation
- **UI**: React Native Paper + Lucide Icons
- **动画**: Reanimated

## 安全设计

- 助记词/私钥永不明文落盘
- VEK (Vault Encryption Key) 存储在 Keychain/Keystore
- 支持生物识别解锁
- 自动锁定机制
- 交易签名确认页

## 相关文档

- [1024Wallet_CURSOR_SPEC.md](../1024ai/1024Wallet_CURSOR_SPEC.md) - 完整设计文档
- [1024Wallet_PAGES_CURSOR_SPEC.md](../1024ai/1024Wallet_PAGES_CURSOR_SPEC.md) - 页面设计文档

## 许可证

MIT License


