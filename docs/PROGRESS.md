# Wallet1024 施工进度追踪

> 从 1024Wallet_CURSOR_SPEC.md 复制的进度面板，在执行过程中持续勾选。

## 进度面板

| Milestone | 目标 | 状态 | 产物 |
|---|---|---|---|
| M0 | 工程初始化 + 基础 CI | ✅ **完成** | iOS/Android 构建就绪，CI 配置完成 |
| M1 | UI 骨架 + 主题 + 导航 | ✅ **完成** | Onboarding/主页空壳，深色主题 |
| M2 | KeyVault + 锁/解锁 | ✅ **完成** | 可创建/恢复钱包 |
| M3 | 账户与链配置 | ✅ **完成** | 多账户/链切换 |
| M4 | EVM 收发 + 历史 | ✅ **完成** | EVM MVP 可用 |
| M5 | Solana/1024 收发 + 历史 | ✅ **完成** | SVM MVP 可用 |
| M6 | 资产引擎（Token） | ✅ **完成** | Token 展示/手动添加 |
| M7 | dApp Browser + Provider | ✅ **完成** | WebView 连接 dApp |
| M8 | WalletConnect v2 | ✅ **完成** | 外部 dApp 连接 |
| M9 | Solana MWA | ✅ **完成** | Solana dApp 调起钱包 |
| M10 | Swap + 设置 + 备份 | ✅ **完成** | 0x + Jupiter |
| M11 | 安全中心（基础） | ✅ **完成** | phishing + 风险提示 |
| M12 | 发布与回归测试 | ⬜ | TestFlight + Internal |

---

## M0：工程初始化 + 工具链

### M0-00 规范与约束
- [x] M0-00-01 选择包管理：yarn
- [x] M0-00-02 Node 版本：.nvmrc (Node 20 LTS)
- [x] M0-00-03 创建 docs/ 并写入 README

### M0-01 初始化 RN 工程
- [x] M0-01-01 `npx react-native init` (React Native 0.83.0)
- [x] M0-01-02 iOS Pod install ✅ (Xcode 26.2)
- [x] M0-01-02 Android local.properties SDK 配置
- [x] M0-01-03 配置 appId/bundleId：`com.chain1024.wallet`
- [ ] M0-01-04 配置 App icon 与启动图（占位图）

### M0-02 工程质量（lint/test/format）
- [x] M0-02-01 安装 eslint + prettier
- [x] M0-02-02 配置 lint、format、typecheck scripts
- [x] M0-02-03 添加 husky + lint-staged
- [x] M0-02-04 添加 jest 基础配置

### M0-03 运行时 Polyfills（Web3 必需）
- [x] M0-03-01 安装 react-native-get-random-values
- [ ] M0-03-02 安装 react-native-quick-crypto（需要安装依赖后配置）
- [x] M0-03-03 安装 buffer/process/react-native-url-polyfill
- [x] M0-03-04 创建 src/polyfills/index.ts
- [x] M0-03-05 创建 crypto smoke test

### M0-04 CI（最小）
- [x] M0-04-01 GitHub Actions：跑 lint + test + typecheck
- [x] M0-04-02 每次 PR 自动触发

---

## M0 验收结果

- ✅ `yarn typecheck` - 通过
- ✅ `yarn lint` - 通过
- ✅ `yarn test` - 通过
- ✅ iOS Pod install - 成功（Xcode 26.2）
- ✅ Android SDK 配置 - 成功
- ✅ iOS 模拟器运行验证 - 成功

---

## M1：UI 骨架 + 主题 + 导航

### M1-01 主题与设计系统
- [x] M1-01-01 安装 UI 依赖 (react-native-paper, lucide-react-native, reanimated, gesture-handler)
- [x] M1-01-02 安装导航依赖 (@react-navigation/native, native-stack, bottom-tabs)
- [x] M1-01-03 建立深色主题 (深色 #111111, 青色 #4cf8f0, 橙色 #ff8127)
- [x] M1-01-04 ThemeProvider 组件

### M1-02 导航结构
- [x] M1-02-01 RootNavigator (Splash → Lock/Onboarding/Main)
- [x] M1-02-02 OnboardingNavigator (10 个屏幕)
- [x] M1-02-03 MainTabNavigator (4 Tab: 钱包/活动/浏览器/设置)
- [x] M1-02-04 WalletStack, ActivityStack, BrowserStack, SettingsStack

### M1-03 屏幕空壳
- [x] SplashScreen - 启动页
- [x] AppLockScreen - 解锁页
- [x] WelcomeScreen - 欢迎页
- [x] CreateOrImportScreen - 创建/导入选择
- [x] TermsAndPrivacyScreen - 条款隐私
- [x] SetPasswordScreen - 设置密码
- [x] EnableBiometricsScreen - 启用生物识别
- [x] ImportRecoveryPhraseScreen - 导入助记词
- [x] BackupIntroScreen - 备份介绍
- [x] RevealRecoveryPhraseScreen - 显示助记词
- [x] ConfirmRecoveryPhraseScreen - 确认助记词
- [x] OnboardingFinishScreen - 完成页
- [x] HomeScreen - 钱包首页 (资产总览)
- [x] AccountManagerScreen - 账户管理
- [x] NetworkSelectorScreen - 网络选择
- [x] TokenDetailScreen - 代币详情
- [x] ReceiveScreen - 接收
- [x] SendScreen - 发送
- [x] ActivityListScreen - 活动列表
- [x] SettingsHomeScreen - 设置首页
- [x] BrowserHomeScreen - 浏览器首页

### M1 验收结果
- ✅ TypeScript 编译通过
- ✅ iOS 模拟器运行成功
- ✅ 完整 UI 流程可走通

---

## M2：核心密钥管理 (KeyVault) ✅

### M2-01 加密模块
- [x] encryption.ts - AES-GCM 加密/解密
- [x] PBKDF2 密钥派生
- [x] 密码哈希和验证

### M2-02 HD 钱包
- [x] HDWallet.ts - BIP-32/39/44 实现
- [x] EVM 账户派生 (secp256k1)
- [x] Solana 账户派生 (ed25519)
- [x] 助记词生成/验证

### M2-03 安全存储
- [x] SecureStorage.ts - react-native-keychain
- [x] AppStorage.ts - MMKV
- [x] 生物识别支持

### M2-04 KeyVault 核心
- [x] createWallet - 创建新钱包
- [x] importWallet - 从助记词恢复
- [x] unlock/lock - 解锁/锁定
- [x] enableBiometrics - 启用生物识别

### M2-05 状态管理
- [x] walletStore.ts - Zustand store
- [x] 屏幕组件集成 KeyVault

### M2 验收结果
- ✅ TypeScript 编译通过
- ✅ iOS Pod install 成功 (89 pods)
- ✅ Metro bundler 启动成功

---

## M3：账户与链配置 ✅

### M3-01 链配置系统
- [x] types.ts - 链类型定义 (ChainConfig, EVMChainConfig, SVMChainConfig)
- [x] defaultChains.ts - 默认链配置
  - EVM: Ethereum, Sepolia, Polygon, Arbitrum, Optimism, Base, BSC
  - SVM: Solana Mainnet, Devnet, **1024 Chain Testnet**
- [x] ChainManager.ts - 链管理器

### M3-02 账户管理
- [x] types.ts - 账户类型定义
- [x] AccountManager.ts - 账户管理器
  - 多账户支持
  - EVM/SVM 分离管理
  - 账户重命名/隐藏

### M3-03 RPC 接口
- [x] EVMProvider.ts - EVM JSON-RPC
  - getBalance, getTransactionCount
  - estimateGas, sendRawTransaction
  - ERC-20 代币支持
- [x] SVMProvider.ts - Solana/1024 JSON-RPC
  - getBalance, getAccountInfo
  - sendTransaction
  - SPL Token 支持

### M3-04 状态管理
- [x] networkStore.ts - 网络状态 (Zustand)
- [x] accountStore.ts - 账户状态 (Zustand)

### M3-05 UI 集成
- [x] HomeScreen - 显示当前链和账户
- [x] NetworkSelectorScreen - 多链切换

### 1024 Chain Testnet 配置
```typescript
{
  id: '1024:testnet',
  name: '1024 Chain Testnet',
  rpcUrl: 'https://testnet-rpc.1024chain.com/rpc/',
  explorer: 'https://testnet-scan.1024chain.com',
  nativeCurrency: { symbol: '1024', decimals: 9 }
}
```

### M3 验收结果
- ✅ TypeScript 编译通过
- ✅ 运行验证通过

---

## M4：EVM 收发 + 历史 ✅

### M4-01 交易构建与签名
- [x] types.ts - 交易类型定义
  - EVMTransaction, EVMTransactionRequest
  - SignedEVMTransaction
  - TransactionRecord, TransactionStatus
  - GasEstimate, GasSettings
- [x] EVMTransactionBuilder.ts
  - RLP 编码
  - 交易构建
  - secp256k1 签名
  - 交易发送

### M4-02 Gas 估算
- [x] estimateGas - 调用 RPC 估算
- [x] 自动添加 10% buffer
- [x] Gas 价格获取

### M4-03 交易历史
- [x] TransactionHistoryManager.ts
  - 本地存储 (MMKV)
  - 按地址/链筛选
  - 状态更新

### M4-04 状态管理
- [x] transactionStore.ts - Zustand store
  - 发送流程状态管理
  - Input → Review → Sending → Success/Error

### M4-05 UI 集成
- [x] SendScreen - 完整发送流程
  - 输入步骤：地址、金额、MAX
  - 确认步骤：交易详情、Gas 费用
  - 发送中：loading 状态
  - 成功：交易哈希、浏览器链接
  - 失败：错误信息、重试
- [x] ActivityListScreen - 交易历史列表
  - 发送/接收图标
  - 状态指示 (pending/confirmed/failed)
  - 点击查看浏览器

### M4 验收结果
- ✅ TypeScript 编译通过
- ✅ ESLint 检查通过 (仅 warnings)
- ✅ Jest 测试通过
- ✅ Metro bundler 启动成功

---

## M5：Solana/1024 收发 + 历史 ✅

### M5-01 SVM 交易构建与签名
- [x] SVMTransactionBuilder.ts
  - ed25519 签名 (nacl)
  - Solana 交易格式
  - 消息序列化
  - Compact-Array 编码

### M5-02 转账实现
- [x] buildTransferTransaction - 构建 System Program Transfer
- [x] transfer - 完整发送流程
- [x] estimateTransferFee - 费用估算 (5000 lamports)

### M5-03 transactionStore 更新
- [x] 支持 SVM 地址验证 (base58, 32-44 字符)
- [x] 集成 SVMTransactionBuilder
- [x] SVM 交易历史记录

### M5-04 UI 更新
- [x] SendScreen 链特定地址提示
- [x] Solana/1024Chain 完整发送流程

### M5 验收结果
- ✅ TypeScript 编译通过
- ✅ ESLint 检查通过 (仅 warnings)
- ✅ Jest 测试通过

---

## M6：资产引擎（Token）✅

### M6-01 Token 数据模型
- [x] types.ts - Token 类型定义
  - TokenInfo, TokenBalance, TokenWithBalance
  - TokenStandard: native, ERC20, SPL
  - AddTokenRequest
- [x] 默认代币列表
  - EVM: USDT, USDC, DAI (Ethereum)
  - SVM: USDC, USDT (Solana)

### M6-02 TokenManager 管理器
- [x] 单例模式
- [x] 原生代币管理
- [x] 默认代币 + 自定义代币
- [x] 隐藏/显示代币
- [x] 余额缓存

### M6-03 余额查询
- [x] getNativeBalance - 原生代币余额
- [x] getERC20Balance - ERC-20 余额
- [x] getSPLBalance - SPL Token 余额
- [x] getAllBalances - 批量查询

### M6-04 自定义代币
- [x] addCustomToken - 添加自定义代币
- [x] removeCustomToken - 删除自定义代币
- [x] hideToken/showToken - 隐藏/显示
- [x] 本地持久化 (MMKV)

### M6-05 状态管理
- [x] tokenStore.ts - Zustand store
- [x] fetchTokens - 获取代币列表
- [x] refreshTokens - 刷新余额
- [x] 自动排序（原生优先，按余额排序）

### M6-06 UI 集成
- [x] HomeScreen Token 列表
- [x] 下拉刷新
- [x] 空状态提示
- [x] 点击跳转 TokenDetail

### M6 验收结果
- ✅ TypeScript 编译通过
- ✅ ESLint 检查通过
- ✅ Jest 测试通过

---

## M7：dApp Browser + Provider ✅

### M7-01 WebView 集成
- [x] 安装 react-native-webview
- [x] iOS pod install
- [x] DappBrowserScreen 组件

### M7-02 EVM Provider (EIP-1193)
- [x] injectedProvider.ts - window.ethereum 注入脚本
- [x] EventEmitter 实现
- [x] request() 方法
- [x] 兼容旧版 API (send, sendAsync, enable)

### M7-03 消息桥接
- [x] WebView → RN: postMessage
- [x] RN → WebView: injectJavaScript
- [x] RPC 请求/响应处理

### M7-04 RPC 方法支持
- [x] eth_requestAccounts - 请求连接
- [x] eth_accounts - 获取已连接账户
- [x] eth_chainId / net_version - 链 ID
- [x] wallet_switchEthereumChain - 切换链
- [x] personal_sign - 消息签名（弹窗）
- [x] eth_sendTransaction - 发送交易（弹窗）
- [x] RPC 透传 (eth_call, eth_getBalance 等)

### M7-05 连接管理
- [x] BrowserManager.ts - 单例管理器
- [x] 已连接站点存储
- [x] 书签管理
- [x] 浏览历史

### M7-06 Browser UI
- [x] BrowserHomeScreen - 热门 dApps、书签、历史
- [x] DappBrowserScreen - URL 栏、导航、书签按钮
- [x] 连接确认弹窗
- [x] 签名请求弹窗
- [x] 交易确认弹窗

### M7 验收结果
- ✅ TypeScript 编译通过
- ✅ ESLint 检查通过
- ✅ Jest 测试通过
- ✅ iOS pod install 成功 (89 pods)

---

## M8：WalletConnect v2 ✅

### M8-01 SDK 集成
- [x] 安装 @walletconnect/web3wallet
- [x] 安装 @walletconnect/core
- [x] 安装 @walletconnect/utils

### M8-02 类型定义
- [x] WCSession - 会话类型
- [x] SessionProposal - 提案类型
- [x] SessionRequest - 请求类型
- [x] StoredWCSession - 持久化类型

### M8-03 WalletConnectManager
- [x] 初始化 Core 和 Web3Wallet
- [x] 事件监听 (session_proposal, session_request, session_delete)
- [x] 配对 (pair)
- [x] 会话批准/拒绝
- [x] 请求批准/拒绝
- [x] 会话管理 (获取、断开)
- [x] 本地存储会话

### M8-04 walletConnectStore
- [x] Zustand store
- [x] 状态管理 (isInitialized, sessions, pendingProposal, pendingRequest)
- [x] Actions (initialize, pair, approve/reject)

### M8-05 ConnectionsScreen
- [x] 会话列表 UI
- [x] 连接 dApp 按钮
- [x] 粘贴 URI 弹窗
- [x] 会话提案确认弹窗
- [x] 断开连接功能

### M8 验收结果
- ✅ TypeScript 编译通过
- ✅ ESLint 检查通过 (仅 warnings)
- ✅ Jest 测试通过
- ✅ iOS pod install 成功

---

## M9：Solana MWA ✅

### M9-01 MWA 类型定义
- [x] AuthorizeRequest/Response - 授权请求/响应
- [x] SignTransactionsRequest - 签名交易请求
- [x] SignMessagesRequest - 签名消息请求
- [x] SignAndSendTransactionsRequest - 签名并发送请求
- [x] MWASession - 会话类型
- [x] MWAPendingRequest - 待处理请求
- [x] MWAErrorCode - 错误码

### M9-02 MWAManager
- [x] 深度链接监听 (Linking.addEventListener)
- [x] 请求解析和分发
- [x] 授权处理 (approveAuthorize)
- [x] 签名交易处理 (approveSignTransactions)
- [x] 签名消息处理 (approveSignMessages)
- [x] 会话管理 (存储/删除)

### M9-03 mwaStore
- [x] Zustand store
- [x] 状态管理 (sessions, pendingRequest)
- [x] Actions (approve/reject)

### M9-04 MWAAuthScreen
- [x] 待处理请求卡片
- [x] 批准/拒绝按钮
- [x] 已授权应用列表
- [x] 清除授权功能

### M9-05 iOS Deep Link 配置
- [x] CFBundleURLTypes - URL Schemes
- [x] solana-wallet scheme
- [x] wallet1024 scheme
- [x] LSApplicationQueriesSchemes

### M9 验收结果
- ✅ TypeScript 编译通过
- ✅ 类型定义完整

---

## M10：Swap + 设置 + 备份 ✅

### M10-01 Swap 类型定义
- [x] SwapToken - 代币类型
- [x] SwapQuote - 报价类型
- [x] SwapRoute - 路由信息
- [x] SwapTxData - 交易数据
- [x] SwapHistoryItem - 历史记录
- [x] 热门代币列表 (EVM + Solana)

### M10-02 SwapManager
- [x] 0x API 集成 (EVM)
- [x] Jupiter API 集成 (Solana)
- [x] 报价获取 (getQuote)
- [x] 滑点设置
- [x] 历史记录管理

### M10-03 swapStore
- [x] Zustand store
- [x] 代币选择
- [x] 金额输入
- [x] 报价获取（防抖）

### M10-04 SwapScreen UI
- [x] 代币选择器
- [x] 金额输入框
- [x] 交换按钮
- [x] 报价详情卡片
- [x] 滑点设置弹窗
- [x] 路由显示

### M10-05 Settings
- [x] SettingsScreen - 设置主页
- [x] 安全设置（生物识别、密码）
- [x] 通用设置（深色模式、语言）
- [x] 钱包设置（网络管理）

### M10-06 Backup
- [x] BackupPhraseScreen - 助记词备份
- [x] 安全警告提示
- [x] 助记词显示/隐藏
- [x] 复制功能
- [x] 安全提示

### M10-07 About
- [x] AboutScreen - 关于页面
- [x] 版本信息
- [x] 功能介绍
- [x] 外部链接
- [x] 法律信息

### M10 验收结果
- ✅ TypeScript 编译通过
- ✅ Swap 支持 EVM 和 Solana
- ✅ 设置和备份功能完整

---

## M11：安全中心（基础）✅

### M11-01 Phishing 黑名单系统
- [x] types.ts - 安全类型定义
  - PhishingSite, PhishingCheckResult
  - RiskType, RiskLevel, RiskResult
  - TransactionRiskAnalysis
  - BlacklistAddress, BlacklistContract
  - ApproveAnalysis
  - SecuritySettings
- [x] PhishingDetector.ts
  - 钓鱼站点检测
  - 内置黑名单
  - 可疑关键词检测
  - 仿冒站点检测
  - 远程黑名单更新 (MetaMask eth-phishing-detect)

### M11-02 风险规则检测
- [x] RiskAnalyzer.ts
  - EVM 交易风险分析
  - Solana 交易风险分析
  - 黑名单地址检测
  - 黑名单合约检测
  - 无限授权检测 (ERC-20 approve)
  - 大额转账检测
  - 总体风险计算

### M11-03 确认页风险提示
- [x] RiskWarningModal.tsx - 风险警告弹窗组件
  - 风险等级展示 (info/warning/danger/critical)
  - 风险列表详情
  - 确认/取消操作
  - 高风险警告框

### M11-04 安全中心 UI
- [x] securityStore.ts - Zustand store
  - 安全设置管理
  - 黑名单统计
  - 更新操作
- [x] SecurityCenterScreen.tsx
  - 安全状态卡片
  - 保护统计 (钓鱼站点/风险地址/风险合约)
  - 黑名单更新按钮
  - 安全设置开关
    - 钓鱼网站检测
    - 交易风险分析
    - 高风险交易确认
    - 自动更新黑名单
  - 风险等级说明
  - 安全提示

### M11-05 导航集成
- [x] 导航注册 SecurityCenterScreen
- [x] SettingsHomeScreen 添加安全中心入口

### M11 验收结果
- ✅ TypeScript 编译通过
- ✅ 钓鱼检测系统完整
- ✅ 风险分析系统完整
- ✅ 安全中心 UI 完整

---

## 审计修复与功能补全（2024-12-13）

### 修复 P0 阻塞项
- [x] 集成 CoinGecko 价格服务 (`src/core/tokens/PriceService.ts`)
- [x] 实现 Solana Provider 注入 (`window.solana` in `injectedProvider.ts`)
- [x] 完成 MWA 响应回调实现 (callback URL response)
- [x] 创建配置模块 (`src/core/config/index.ts`) - API Keys 管理

### 修复 P1 重要项
- [x] QRScannerModal - 二维码扫描弹窗
- [x] FeeSettingsSheet - Gas 费用编辑弹窗
- [x] ActivityDetailScreen - 交易详情页

### 补充 P2 功能页面
- [x] BrowserBookmarksScreen - 书签管理
- [x] BrowserHistoryScreen - 历史记录
- [x] AddNetworkScreen - 添加自定义网络
- [x] TokensSettingsScreen - 代币管理设置
- [x] ContactsScreen - 联系人管理

### 新增模块导出
- [x] `src/core/tokens/index.ts` - 导出 PriceService
- [x] `src/core/browser/index.ts` - 导出 Solana Provider 函数
- [x] `src/app/screens/main/index.ts` - 导出新增页面
- [x] `src/app/screens/settings/index.ts` - 导出新增页面
- [x] `src/app/components/modals/index.ts` - 导出新增弹窗组件

### Storage Keys 更新
- [x] 添加 `PRICE_CACHE` - 价格缓存
- [x] 添加 `PHISHING_BLACKLIST` - 钓鱼黑名单
- [x] 添加 `ADDRESS_BLACKLIST` - 地址黑名单
- [x] 添加 `CONTRACT_BLACKLIST` - 合约黑名单

---

## 下一步

- [ ] M12：发布与回归测试
  - [ ] 配置 Android 签名
  - [ ] 配置 iOS TestFlight
  - [ ] 执行手工测试清单
  - [ ] 完善 Maestro E2E 测试

