export default {
  langName: '繁體中文',
  meta: {
    title: '1024Wallet — 多鏈自託管 Web3 錢包',
    description:
      '一站式多鏈錢包，支援 EVM、Solana 與 1024。自託管、安全、內建 dApp 瀏覽器與 Swap。',
    privacyTitle: '隱私權政策 — 1024Wallet',
    privacyDesc: '1024Wallet 隱私權政策',
    termsTitle: '服務條款 — 1024Wallet',
    termsDesc: '1024Wallet 服務條款',
    securityTitle: '安全 — 1024Wallet',
    securityDesc: '1024Wallet 的多層安全架構',
  },
  nav: {
    features: '特色',
    security: '安全',
    how: '快速上手',
    faq: '常見問題',
    download: '下載',
  },
  hero: {
    badge: '多鏈 · 自託管 · 開放原始碼',
    titlePrefix: '把你的資產',
    titleAccent: '握在手中',
    subtitle:
      '1024Wallet 是一個跨鏈 Web3 錢包，原生支援 EVM、Solana 與 1024。私鑰永遠不會離開你的裝置。',
    pill1: '無需註冊',
    pill2: '私鑰本機加密',
    pill3: '100% 開源',
  },
  chains: {
    label: '原生支援的網路',
  },
  features: {
    eyebrow: '為何選擇 1024Wallet',
    title: '為 Web3 而生的一切',
    subtitle:
      '從助記詞到 dApp，從轉帳到 Swap —— 一個 App 全部搞定。',
    selfCustody: {
      title: '完全自託管',
      description:
        '助記詞與私鑰透過 Keychain / Keystore 在本機加密儲存，絕不上傳伺服器。',
    },
    multichain: {
      title: '多鏈整合',
      description:
        'EVM、Solana、1024 多鏈帳戶在同一介面切換，無需安裝多個錢包 App。',
    },
    browser: {
      title: 'dApp 瀏覽器',
      description:
        '內建 WebView 注入 Provider，以原生體驗存取任何 dApp。',
    },
    walletconnect: {
      title: 'WalletConnect v2',
      description:
        '透過 WalletConnect 與桌面 dApp 安全連線，掃描 QR Code 即可簽署。',
    },
    swap: {
      title: '一鍵 Swap',
      description:
        '整合 0x 與 Jupiter，跨鏈取得最佳報價，數秒完成代幣兌換。',
    },
    securityFeature: {
      title: '安全中心',
      description:
        '內建釣魚網站偵測、風險代幣提示、Mempool 模擬，簽署前看清後果。',
    },
  },
  showcase: {
    eyebrow: '精心設計',
    title: '每一個細節都為你著想',
    subtitle: '深色介面 · 大字級 · 一目了然的資產檢視。',
    totalAssets: '總資產',
    send: '傳送',
    receive: '接收',
    swap: 'Swap',
    buy: '購買',
    tokens: '代幣',
    nft: 'NFT',
    activity: '活動',
    swapTokens: '兌換代幣',
    youPay: '支付',
    youReceive: '收到',
    slippage: '滑點',
    route: '路由',
    confirmSwap: '確認 Swap',
  },
  how: {
    eyebrow: '輕鬆上手',
    title: '三步進入 Web3',
    subtitle: '不需要懂區塊鏈，也不需要看教學。',
    step1: {
      title: '下載 App',
      description:
        'iOS 與 Android 雙端發布，從 App Store / Google Play 安裝。',
    },
    step2: {
      title: '建立或匯入錢包',
      description:
        '新用戶一鍵產生助記詞；老用戶支援 12/24 詞匯入，秒進帳戶。',
    },
    step3: {
      title: '開始使用 Web3',
      description:
        '收發資產、連接 dApp、Swap、簽署 —— 一個 App 全部完成。',
    },
  },
  security: {
    eyebrow: '安全',
    title1: '你的私鑰，',
    title2: '只屬於你',
    body: '自託管不只是口號 —— 1024Wallet 從架構層面就杜絕了我們接觸你資產的可能。程式碼開源、金鑰本機加密、無中心化相依。',
    cta: '閱讀完整安全白皮書',
    keychain: {
      title: 'Keychain / Keystore 加密',
      description:
        '助記詞由系統級安全模組加密保存，App 解除安裝或換機即銷毀。',
    },
    noLeave: {
      title: '私鑰永不離開裝置',
      description:
        '沒有雲端備份、沒有伺服器儲存。我們不持有，也無法存取你的資產。',
    },
    phishing: {
      title: '釣魚與風險代幣提示',
      description:
        '簽署前自動比對網域黑名單與代幣風險資料庫，看清後果再點確認。',
    },
    simulation: {
      title: '交易模擬',
      description:
        '發起前預演鏈上效果，餘額變化、授權變化一目了然。',
    },
  },
  faq: {
    eyebrow: '常見問題',
    title: '還有疑問？',
    subtitle: '最常被問到的問題，看看是否能幫到你。',
    contact: '還有問題？',
    contactLink: '聯絡我們',
    q1: {
      q: '1024Wallet 會儲存我的助記詞嗎？',
      a: '不會。助記詞透過 iOS Keychain / Android Keystore 加密後儲存在你的裝置上，App 不會上傳到任何伺服器。即使我們想看也看不到。',
    },
    q2: {
      q: '如果我換手機或刪除 App，資產會遺失嗎？',
      a: '資產存於鏈上，不在 App 內。只需在新裝置上用同一組助記詞還原錢包即可。請務必離線備份助記詞。',
    },
    q3: {
      q: '支援哪些鏈？',
      a: '目前支援 Ethereum / Polygon / BNB Chain / Arbitrum / Optimism / Base 等所有 EVM 相容鏈，以及 Solana 與 1024。後續將持續擴增。',
    },
    q4: {
      q: '為何需要授權 / 簽署？',
      a: '與 dApp 互動時，鏈上操作需要你的私鑰簽署才能生效。1024Wallet 會在簽署前完整呈現內容、模擬鏈上效果與潛在風險。',
    },
    q5: {
      q: '免費嗎？',
      a: '1024Wallet 完全免費。鏈上手續費（Gas）由你直接支付給網路驗證節點，我們不收取任何轉帳手續費。Swap 時聚合器（0x / Jupiter）可能收取極低費用。',
    },
    q6: {
      q: '是開放原始碼嗎？',
      a: '是。程式碼託管於 GitHub，社群可審計每一行涉及私鑰與簽署的邏輯。',
    },
    q7: {
      q: '安卓與 iOS 功能有差異嗎？',
      a: '主要功能一致。Solana 端 iOS 透過 WalletConnect，Android 額外支援 MWA（Mobile Wallet Adapter）原生協議。',
    },
  },
  cta: {
    titleLine1: '準備好掌控',
    titleAccent: '你的資產',
    titleLine2: '了嗎？',
    subtitle: '立即下載 1024Wallet，開啟你的 Web3 之旅。',
  },
  footer: {
    tagline:
      '100% 開源、自託管、跨鏈 Web3 錢包 —— EVM、Solana 與 1024。每一行程式碼都在 GitHub。',
    product: '產品',
    resources: '資源',
    legal: '法律',
    download: '下載',
    features: '特色',
    security: '安全',
    faq: '常見問題',
    help: '幫助中心',
    whitepaper: '安全白皮書',
    github: 'GitHub',
    brand: '品牌素材',
    privacy: '隱私權政策',
    terms: '服務條款',
    cookies: 'Cookie',
    rights: '保留所有權利。',
    madeBy: '由 1024AI 團隊精心打造',
  },
  download: {
    iosSmall: '於下列平台下載',
    iosBig: 'App Store',
    androidSmall: '應用取得自',
    androidBig: 'Google Play',
    comingSoonTo: '即將上線',
  },
  github: {
    star: '在 GitHub 上加 Star',
    view: '在 GitHub 上檢視',
    short: 'GitHub',
  },
  preLaunch: {
    note: 'App 即將上線，在 GitHub 加 Star 第一時間收到通知。',
  },
  privacy: {
    title: '隱私權政策',
    updated: '最後更新：2026 年 5 月',
    overviewTitle: '概述',
    overviewBody:
      '1024Wallet 是一款完全自託管的加密錢包。我們的核心承諾是：我們不收集、不儲存、也無法存取你的私鑰、助記詞或任何資產。',
    notCollectTitle: '我們不收集的資料',
    notCollect1: '助記詞、私鑰、密碼',
    notCollect2: '錢包地址與伺服器帳號的關聯',
    notCollect3: '個人身分資訊（姓名、電子郵件、電話等）',
    mayUseTitle: '我們可能使用的資料',
    mayUse1: '匿名當機紀錄（僅在你授權後）',
    mayUse2: '彙總的、匿名的使用統計',
    mayUse3: '第三方 RPC 節點請求（與鏈互動時必需）',
    contactTitle: '聯絡我們',
    contactBody: '如有任何隱私相關問題，請聯絡 ',
    contactEmail: 'privacy@1024wallet.com',
  },
  terms: {
    title: '服務條款',
    updated: '最後更新：2026 年 5 月',
    noticeTitle: '使用須知',
    noticeBody:
      '使用 1024Wallet 即表示你已閱讀、理解並同意以下條款。若你不同意，請勿使用本應用程式。',
    selfCustodyTitle: '自託管聲明',
    selfCustodyBody:
      '1024Wallet 為非託管錢包。你 —— 僅有你 —— 持有助記詞與私鑰。一旦遺失，無法找回。請務必將助記詞離線妥善備份。',
    riskTitle: '風險免責',
    riskBody:
      '加密貨幣市場波動劇烈，並存在各種鏈上風險（釣魚、合約漏洞、Rug Pull）。1024Wallet 提供工具協助你辨識風險，但最終的簽署與決策皆在你自己手中。',
    thirdPartyTitle: '第三方服務',
    thirdPartyBody:
      'App 內整合的 dApp、Swap 聚合器（0x、Jupiter 等）由第三方提供，其行為受其自己的服務條款約束。我們不對第三方服務承擔責任。',
    contactTitle: '聯絡',
    contactBody: '條款相關問題請聯絡 ',
    contactEmail: 'legal@1024wallet.com',
  },
  openSource: {
    eyebrow: '開源',
    title1: '預設開源，',
    title2: '永遠如此。',
    body: '當你把私鑰託付給一個 App，你應該有權讀它的程式碼。1024Wallet 的每一部分 —— 錢包邏輯、密碼學、dApp 瀏覽器、Swap 路由 —— 全部公開在 GitHub。沒有黑盒，沒有閉源二進位。',
    viewSource: '瀏覽原始碼',
    point1: {
      title: '全部錢包邏輯',
      description:
        '每一行程式碼都在 GitHub，任何人都可以閱讀、審計、Fork。',
    },
    point2: {
      title: '密碼學全透明',
      description: '使用標準開源函式庫（Noble、scure），每一次簽署都可審計。',
    },
    point3: {
      title: '無閉源相依',
      description:
        '我們打包的每一個函式庫都是開放原始碼，錢包裡沒有任何私有 SDK。',
    },
    treeNote: '上述每個目錄都公開 —— 你可以讀、建置、Fork。',
  },
  securityPage: {
    eyebrow: '安全',
    title1: '四層防禦，',
    title2: '只為你的資產',
    subtitle:
      '1024Wallet 的安全不是口號，而是從架構、密碼學、UI 到營運的全鏈路設計。',
    storageTitle: '金鑰儲存',
    storage1: 'iOS Keychain（啟用 Secure Enclave）',
    storage2: 'Android Keystore（StrongBox / TEE）',
    storage3: '生物辨識解鎖（Face ID / Touch ID / 指紋）',
    storage4: 'App 解除安裝即銷毀，不留殘餘',
    derivationTitle: '金鑰派生',
    derivation1: 'BIP-39 助記詞（12 / 24 詞）',
    derivation2: 'BIP-32 / BIP-44 階層式確定派生',
    derivation3: 'Ed25519（Solana / 1024）',
    derivation4: 'secp256k1（EVM）',
    txTitle: '交易安全',
    tx1: '簽署前完整內容展示',
    tx2: '鏈上模擬（balance / approval / NFT 變化）',
    tx3: '釣魚網域黑名單即時校驗',
    tx4: '可疑代幣 / 高風險合約提示',
    privacyTitle: '隱私',
    privacy1: '無帳戶系統、無註冊',
    privacy2: '無 KYC、無追蹤',
    privacy3: 'RPC 請求不上報至我方伺服器',
    privacy4: '當機紀錄僅在你授權後傳送',
    disclosureTitle: '發現安全問題？',
    disclosureBody:
      '我們有公開的安全揭露政策與獎金計畫，歡迎研究者負責任地揭露漏洞。',
    disclosureEmail: 'security@1024wallet.com',
  },
};
