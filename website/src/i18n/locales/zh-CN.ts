export default {
  langName: '简体中文',
  meta: {
    title: '1024Wallet — 多链自托管 Web3 钱包',
    description:
      '一站式多链钱包，支持 EVM、Solana 与 1024。自托管、安全、内置 dApp 浏览器与 Swap。',
    privacyTitle: '隐私政策 — 1024Wallet',
    privacyDesc: '1024Wallet 隐私政策',
    termsTitle: '服务条款 — 1024Wallet',
    termsDesc: '1024Wallet 服务条款',
    securityTitle: '安全 — 1024Wallet',
    securityDesc: '1024Wallet 的多层安全架构',
  },
  nav: {
    features: '特性',
    security: '安全',
    how: '上手',
    faq: '常见问题',
    download: '下载',
  },
  hero: {
    badge: '多链 · 自托管 · 开源',
    titlePrefix: '把你的资产',
    titleAccent: '握在手中',
    subtitle:
      '1024Wallet 是一个跨链 Web3 钱包，原生支持 EVM、Solana 与 1024。私钥永远不会离开你的设备。',
    pill1: '无需注册',
    pill2: '私钥本地加密',
    pill3: '100% 开源',
  },
  chains: {
    label: '原生支持的网络',
  },
  features: {
    eyebrow: '为什么是 1024Wallet',
    title: '为 Web3 而生的一切',
    subtitle:
      '从助记词到 dApp，从转账到 Swap —— 一个 App 全部搞定。',
    selfCustody: {
      title: '完全自托管',
      description:
        '助记词与私钥通过 Keychain / Keystore 本地加密存储，永远不上传服务器。',
    },
    multichain: {
      title: '多链统一',
      description:
        'EVM、Solana、1024 多链账户在同一界面切换，无需安装多个钱包 App。',
    },
    browser: {
      title: 'dApp 浏览器',
      description:
        '内置 WebView 注入 Provider，原生体验访问任意 dApp，无需切换浏览器。',
    },
    walletconnect: {
      title: 'WalletConnect v2',
      description:
        '通过 WalletConnect 与桌面 dApp 安全连接，一码扫描即可签名。',
    },
    swap: {
      title: '一键 Swap',
      description:
        '集成 0x 与 Jupiter，跨链获取最优报价，几秒内完成代币兑换。',
    },
    securityFeature: {
      title: '安全中心',
      description:
        '内置钓鱼网站检测、风险代币提示、Mempool 模拟，签名前看清后果。',
    },
  },
  showcase: {
    eyebrow: '精心设计',
    title: '每一个细节都为你考虑',
    subtitle: '深色界面 · 大字号 · 一目了然的资产视图。',
    totalAssets: '总资产',
    send: '发送',
    receive: '接收',
    swap: 'Swap',
    buy: '购买',
    tokens: '代币',
    nft: 'NFT',
    activity: '活动',
    swapTokens: '兑换代币',
    youPay: '支付',
    youReceive: '接收',
    slippage: '滑点',
    route: '路由',
    confirmSwap: '确认 Swap',
  },
  how: {
    eyebrow: '上手简单',
    title: '三步进入 Web3',
    subtitle: '不需要懂区块链，也不需要看教程。',
    step1: {
      title: '下载 App',
      description:
        'iOS 与 Android 双端发布，从 App Store / Google Play 安装。',
    },
    step2: {
      title: '创建或导入钱包',
      description:
        '新用户一键生成助记词；老用户支持 12/24 词导入，秒进账户。',
    },
    step3: {
      title: '开始使用 Web3',
      description:
        '收发资产、连接 dApp、Swap、签名 —— 一个 App 全部完成。',
    },
  },
  security: {
    eyebrow: '安全',
    title1: '你的私钥，',
    title2: '只属于你',
    body: '自托管不只是口号 —— 1024Wallet 从架构层面就杜绝了我们接触你资产的可能。代码开源、密钥本地加密、无中心化依赖。',
    cta: '阅读完整安全白皮书',
    keychain: {
      title: 'Keychain / Keystore 加密',
      description:
        '助记词由系统级安全模块加密保存，App 卸载或换机即销毁。',
    },
    noLeave: {
      title: '私钥从不离开设备',
      description:
        '没有云备份、没有服务器存储。我们不持有，也无法访问你的资产。',
    },
    phishing: {
      title: '钓鱼与风险代币提示',
      description:
        '签名前自动比对域名黑名单与代币风险数据库，看清后果再点确认。',
    },
    simulation: {
      title: '交易模拟',
      description:
        '发起前预演链上效果，余额变化、授权变化一目了然。',
    },
  },
  faq: {
    eyebrow: '常见问题',
    title: '还有疑问？',
    subtitle: '最常被问到的问题，看看是否能帮到你。',
    contact: '还有问题？',
    contactLink: '联系我们',
    q1: {
      q: '1024Wallet 会保存我的助记词吗？',
      a: '不会。助记词通过 iOS Keychain / Android Keystore 加密后保存在你的设备上，App 不会上传到任何服务器。即使我们想看也看不到。',
    },
    q2: {
      q: '如果我换手机或者删了 App，资产会丢吗？',
      a: '资产存在链上，不在 App 里。你只需用同一组助记词在新设备上恢复钱包即可。请务必离线备份助记词。',
    },
    q3: {
      q: '支持哪些链？',
      a: '当前支持 Ethereum / Polygon / BNB Chain / Arbitrum / Optimism / Base 等所有 EVM 兼容链，以及 Solana 与 1024。后续将持续接入。',
    },
    q4: {
      q: '为什么需要授权 / 签名？',
      a: '与 dApp 交互时，链上操作需要你的私钥签名才能生效。1024Wallet 会在签名前展示完整内容、模拟链上效果与潜在风险。',
    },
    q5: {
      q: '免费吗？',
      a: '1024Wallet 完全免费。链上交易费（Gas）由你直接支付给网络验证节点，我们不抽取任何转账手续费。Swap 时聚合器（0x / Jupiter）可能收取极低费用。',
    },
    q6: {
      q: '是开源的吗？',
      a: '是。代码托管在 GitHub，社区可审计每一行涉及私钥与签名的逻辑。',
    },
    q7: {
      q: '安卓和 iOS 有功能差异吗？',
      a: '主要功能一致。Solana 端 iOS 通过 WalletConnect，Android 额外支持 MWA（Mobile Wallet Adapter）原生协议。',
    },
  },
  cta: {
    titleLine1: '准备好掌控',
    titleAccent: '你的资产',
    titleLine2: '了吗？',
    subtitle: '现在就下载 1024Wallet，开启你的 Web3 之旅。',
  },
  footer: {
    tagline:
      '100% 开源、自托管、跨链 Web3 钱包 —— EVM、Solana 与 1024。每一行代码都在 GitHub。',
    product: '产品',
    resources: '资源',
    legal: '法律',
    download: '下载',
    features: '特性',
    security: '安全',
    faq: '常见问题',
    help: '帮助中心',
    whitepaper: '安全白皮书',
    github: 'GitHub',
    brand: '品牌素材',
    privacy: '隐私政策',
    terms: '服务条款',
    cookies: 'Cookie',
    rights: '保留所有权利。',
    madeBy: '由 1024AI 团队精心打造',
  },
  download: {
    iosSmall: '在以下平台下载',
    iosBig: 'App Store',
    androidSmall: '应用获取自',
    androidBig: 'Google Play',
    comingSoonTo: '即将上线',
  },
  github: {
    star: '在 GitHub 上加 Star',
    view: '在 GitHub 上查看',
    short: 'GitHub',
  },
  preLaunch: {
    note: 'App 即将上线，在 GitHub 加 Star 第一时间收到通知。',
  },
  privacy: {
    title: '隐私政策',
    updated: '最后更新：2026 年 5 月',
    overviewTitle: '概述',
    overviewBody:
      '1024Wallet 是一款完全自托管的加密钱包。我们的核心承诺是：我们不收集、不存储、也无法访问你的私钥、助记词或任何资产。',
    notCollectTitle: '我们不收集什么',
    notCollect1: '助记词、私钥、密码',
    notCollect2: '钱包地址与服务器账号的关联',
    notCollect3: '个人身份信息（姓名、邮箱、电话等）',
    mayUseTitle: '我们可能使用什么',
    mayUse1: '匿名崩溃日志（仅在你授权后）',
    mayUse2: '聚合的、匿名的使用统计',
    mayUse3: '第三方 RPC 节点的请求（与链交互时必需）',
    contactTitle: '联系我们',
    contactBody: '如有任何隐私相关问题，请联系 ',
    contactEmail: 'privacy@1024wallet.com',
  },
  terms: {
    title: '服务条款',
    updated: '最后更新：2026 年 5 月',
    noticeTitle: '使用须知',
    noticeBody:
      '使用 1024Wallet 即表示你已阅读、理解并同意以下条款。如果你不同意，请勿使用本应用。',
    selfCustodyTitle: '自托管声明',
    selfCustodyBody:
      '1024Wallet 是非托管钱包。你 —— 仅有你 —— 持有助记词和私钥。一旦丢失，无法找回。请务必将助记词离线备份妥当。',
    riskTitle: '风险免责',
    riskBody:
      '加密货币市场存在剧烈波动与各种链上风险（钓鱼、合约漏洞、Rug Pull）。1024Wallet 提供工具帮你识别风险，但最终的签名与决策都在你自己手中。',
    thirdPartyTitle: '第三方服务',
    thirdPartyBody:
      'App 内集成的 dApp、Swap 聚合器（0x、Jupiter 等）由第三方提供，其行为受其自己的服务条款约束。我们不对第三方服务承担责任。',
    contactTitle: '联系',
    contactBody: '条款相关问题请联系 ',
    contactEmail: 'legal@1024wallet.com',
  },
  openSource: {
    eyebrow: '开源',
    title1: '默认开源，',
    title2: '永远如此。',
    body: '当你把私钥托付给一个 App，你应该有权读它的代码。1024Wallet 的每一部分 —— 钱包逻辑、密码学、dApp 浏览器、Swap 路由 —— 全部公开在 GitHub。没有黑盒，没有闭源二进制。',
    viewSource: '浏览源代码',
    point1: {
      title: '全部钱包逻辑',
      description: '每一行代码都在 GitHub，任何人都可以阅读、审计、Fork。',
    },
    point2: {
      title: '密码学全透明',
      description: '使用标准开源库（Noble、scure），每一次签名都可审计。',
    },
    point3: {
      title: '无闭源依赖',
      description: '我们打包的每一个库都是开源的，钱包里没有任何私有 SDK。',
    },
    treeNote: '上述每个目录都公开 —— 你可以读、构建、Fork。',
  },
  securityPage: {
    eyebrow: '安全',
    title1: '四层防御，',
    title2: '只为你的资产',
    subtitle:
      '1024Wallet 的安全不是一句口号，而是从架构、密码学、UI 到运营的全链路设计。',
    storageTitle: '密钥存储',
    storage1: 'iOS Keychain（启用 Secure Enclave）',
    storage2: 'Android Keystore（StrongBox / TEE）',
    storage3: '生物识别解锁（Face ID / Touch ID / 指纹）',
    storage4: 'App 卸载即销毁，不残留',
    derivationTitle: '密钥派生',
    derivation1: 'BIP-39 助记词（12 / 24 词）',
    derivation2: 'BIP-32 / BIP-44 分层确定派生',
    derivation3: 'Ed25519（Solana / 1024）',
    derivation4: 'secp256k1（EVM）',
    txTitle: '交易安全',
    tx1: '签名前完整内容展示',
    tx2: '链上模拟（balance / approval / NFT 变化）',
    tx3: '钓鱼域名黑名单实时校验',
    tx4: '可疑代币 / 高风险合约提示',
    privacyTitle: '隐私',
    privacy1: '无账户系统、无注册',
    privacy2: '无 KYC、无追踪',
    privacy3: 'RPC 请求不上报到我方服务器',
    privacy4: '崩溃日志仅在你授权后发送',
    disclosureTitle: '发现安全问题？',
    disclosureBody:
      '我们有公开的安全披露政策与赏金计划，欢迎研究者负责任地披露漏洞。',
    disclosureEmail: 'security@1024wallet.com',
  },
};
