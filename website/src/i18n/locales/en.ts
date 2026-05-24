export default {
  langName: 'English',
  meta: {
    title: '1024Wallet — Multichain self-custodial Web3 wallet',
    description:
      'One-stop multichain wallet supporting EVM, Solana, and 1024. Self-custodial, secure, with built-in dApp browser and Swap.',
    privacyTitle: 'Privacy Policy — 1024Wallet',
    privacyDesc: '1024Wallet Privacy Policy',
    termsTitle: 'Terms of Service — 1024Wallet',
    termsDesc: '1024Wallet Terms of Service',
    securityTitle: 'Security — 1024Wallet',
    securityDesc: 'The multilayered security architecture of 1024Wallet',
  },
  nav: {
    features: 'Features',
    security: 'Security',
    how: 'Get Started',
    faq: 'FAQ',
    download: 'Download',
  },
  hero: {
    badge: 'Multichain · Self-custodial · Open Source',
    titlePrefix: 'Hold your assets',
    titleAccent: 'in your own hands',
    subtitle:
      '1024Wallet is a multichain Web3 wallet natively supporting EVM, Solana, and 1024. Your private keys never leave your device.',
    pill1: 'No signup',
    pill2: 'Local key encryption',
    pill3: '100% Open Source',
  },
  chains: {
    label: 'Networks supported natively',
  },
  features: {
    eyebrow: 'Why 1024Wallet',
    title: 'Everything for Web3',
    subtitle:
      'From seed phrase to dApp, from transfer to swap — one app does it all.',
    selfCustody: {
      title: 'Fully self-custodial',
      description:
        'Seed phrase and private keys encrypted locally with Keychain / Keystore — never uploaded.',
    },
    multichain: {
      title: 'Unified multichain',
      description:
        'EVM, Solana, and 1024 in one interface — no need for multiple wallet apps.',
    },
    browser: {
      title: 'dApp browser',
      description:
        'Built-in WebView with provider injection — native experience for any dApp.',
    },
    walletconnect: {
      title: 'WalletConnect v2',
      description:
        'Securely connect to desktop dApps — scan one QR to sign.',
    },
    swap: {
      title: 'One-tap swap',
      description:
        '0x and Jupiter integrated for cross-chain best quotes — swap in seconds.',
    },
    securityFeature: {
      title: 'Security center',
      description:
        'Phishing detection, risky token alerts, mempool simulation — see consequences before signing.',
    },
  },
  showcase: {
    eyebrow: 'Crafted with care',
    title: 'Every detail considered',
    subtitle: 'Dark interface · Large type · At-a-glance asset view.',
    totalAssets: 'Total assets',
    send: 'Send',
    receive: 'Receive',
    swap: 'Swap',
    buy: 'Buy',
    tokens: 'Tokens',
    nft: 'NFTs',
    activity: 'Activity',
    swapTokens: 'Swap tokens',
    youPay: 'You pay',
    youReceive: 'You receive',
    slippage: 'Slippage',
    route: 'Route',
    confirmSwap: 'Confirm swap',
  },
  how: {
    eyebrow: 'Easy to start',
    title: 'Three steps into Web3',
    subtitle: 'No blockchain knowledge required, no tutorial needed.',
    step1: {
      title: 'Download the app',
      description:
        'Available on iOS and Android — install from App Store or Google Play.',
    },
    step2: {
      title: 'Create or import',
      description:
        'New users get a fresh seed phrase. Existing users import 12 or 24 words.',
    },
    step3: {
      title: 'Use Web3',
      description:
        'Send, receive, connect to dApps, swap, sign — all in one app.',
    },
  },
  security: {
    eyebrow: 'Security',
    title1: 'Your keys,',
    title2: 'only yours',
    body: 'Self-custody is not just a slogan — 1024Wallet is architected to make access to your assets impossible for us. Open source, locally encrypted, no central dependency.',
    cta: 'Read full security whitepaper',
    keychain: {
      title: 'Keychain / Keystore encryption',
      description:
        'Seed phrase encrypted by system security module — destroyed on app uninstall or device change.',
    },
    noLeave: {
      title: 'Keys never leave device',
      description:
        "No cloud backup, no server storage. We don't hold and can't access your assets.",
    },
    phishing: {
      title: 'Phishing and risk alerts',
      description:
        'Auto-check domain blacklist and token risk database before signing.',
    },
    simulation: {
      title: 'Transaction simulation',
      description:
        'Preview on-chain effects: balance changes, approvals — clear before you confirm.',
    },
  },
  faq: {
    eyebrow: 'FAQ',
    title: 'Still have questions?',
    subtitle: 'The most-asked questions — see if any help.',
    contact: 'Still got questions?',
    contactLink: 'Contact us',
    q1: {
      q: 'Does 1024Wallet save my seed phrase?',
      a: "No. The seed phrase is encrypted with iOS Keychain / Android Keystore and stored on your device. Never uploaded — we couldn't see it even if we wanted to.",
    },
    q2: {
      q: 'If I change phones or delete the app, will my assets be lost?',
      a: 'Assets live on-chain, not in the app. Just restore with the same seed phrase on a new device. Always back up your seed phrase offline.',
    },
    q3: {
      q: 'Which chains are supported?',
      a: 'Currently Ethereum / Polygon / BNB Chain / Arbitrum / Optimism / Base and other EVM chains, plus Solana and 1024. More coming.',
    },
    q4: {
      q: 'Why do I need to authorize / sign?',
      a: 'On-chain actions require your private key signature. 1024Wallet shows full content, simulated effects, and risk warnings before signing.',
    },
    q5: {
      q: 'Is it free?',
      a: 'Yes, completely free. Gas fees go directly to network validators. Swap aggregators (0x / Jupiter) may charge tiny routing fees.',
    },
    q6: {
      q: 'Is it open source?',
      a: 'Yes. Code is hosted on GitHub — the community can audit every line that touches keys and signatures.',
    },
    q7: {
      q: 'Any differences between iOS and Android?',
      a: 'Core features are identical. On Android, Solana additionally supports native MWA (Mobile Wallet Adapter); iOS uses WalletConnect.',
    },
  },
  cta: {
    titleLine1: 'Ready to take control of',
    titleAccent: 'your assets',
    titleLine2: '?',
    subtitle: 'Download 1024Wallet now and start your Web3 journey.',
  },
  footer: {
    tagline:
      '100% open source. Self-custodial. Multichain — EVM, Solana, and 1024. Every line of code is on GitHub.',
    product: 'Product',
    resources: 'Resources',
    legal: 'Legal',
    download: 'Download',
    features: 'Features',
    security: 'Security',
    faq: 'FAQ',
    help: 'Help Center',
    whitepaper: 'Security Whitepaper',
    github: 'GitHub',
    brand: 'Brand Assets',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    cookies: 'Cookies',
    rights: 'All rights reserved.',
    madeBy: 'Made with ❤︎ by 1024AI',
  },
  download: {
    iosSmall: 'Download on the',
    iosBig: 'App Store',
    androidSmall: 'GET IT ON',
    androidBig: 'Google Play',
    comingSoonTo: 'Coming soon to',
  },
  github: {
    star: 'Star on GitHub',
    view: 'View on GitHub',
    short: 'GitHub',
  },
  preLaunch: {
    note: 'Apps launching soon. Star the repo to get notified.',
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Last updated: May 2026',
    overviewTitle: 'Overview',
    overviewBody:
      '1024Wallet is a fully self-custodial crypto wallet. Our core commitment: we do not collect, store, or access your private keys, seed phrases, or assets.',
    notCollectTitle: "What we don't collect",
    notCollect1: 'Seed phrases, private keys, passwords',
    notCollect2: 'Mapping between wallet addresses and server accounts',
    notCollect3: 'Personal info (name, email, phone, etc.)',
    mayUseTitle: 'What we may use',
    mayUse1: 'Anonymous crash logs (only with your consent)',
    mayUse2: 'Aggregated, anonymous usage statistics',
    mayUse3: 'Third-party RPC node requests (required for chain interaction)',
    contactTitle: 'Contact',
    contactBody: 'For privacy questions, contact ',
    contactEmail: 'privacy@1024wallet.com',
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Last updated: May 2026',
    noticeTitle: 'Notice',
    noticeBody:
      'Using 1024Wallet means you have read, understood, and agreed to the following terms. If you do not agree, please do not use the app.',
    selfCustodyTitle: 'Self-custody notice',
    selfCustodyBody:
      '1024Wallet is a non-custodial wallet. You — and only you — hold the seed phrase and private keys. Once lost, they cannot be recovered. Please back up your seed phrase offline.',
    riskTitle: 'Risk disclaimer',
    riskBody:
      'Crypto markets are volatile with various on-chain risks (phishing, contract bugs, rug pulls). 1024Wallet provides tools to identify risks, but the final decision and signing is yours.',
    thirdPartyTitle: 'Third-party services',
    thirdPartyBody:
      'In-app dApps and swap aggregators (0x, Jupiter, etc.) are provided by third parties governed by their own terms. We are not responsible for third-party services.',
    contactTitle: 'Contact',
    contactBody: 'For terms-related questions, contact ',
    contactEmail: 'legal@1024wallet.com',
  },
  openSource: {
    eyebrow: 'Open Source',
    title1: 'Open by default.',
    title2: 'Always.',
    body: 'When you trust an app with your private keys, you should be able to read its code. Every part of 1024Wallet — wallet logic, cryptography, dApp browser, swap router — is public on GitHub. No black boxes. No closed binaries.',
    viewSource: 'Browse the source',
    point1: {
      title: 'All wallet logic',
      description:
        'Every line of code is on GitHub for anyone to read, audit, or fork.',
    },
    point2: {
      title: 'Cryptography in the open',
      description:
        'Standard libraries (Noble, scure) — every signing operation is auditable.',
    },
    point3: {
      title: 'No closed dependencies',
      description:
        'Every package we ship is open source too. Zero proprietary SDKs in your wallet.',
    },
    treeNote: 'Every directory above is public — read, build, fork.',
  },
  securityPage: {
    eyebrow: 'Security',
    title1: 'Four layers of defense,',
    title2: 'for your assets',
    subtitle:
      "Security at 1024Wallet isn't a slogan — it's a full-stack design from architecture, cryptography, UI, to operations.",
    storageTitle: 'Key storage',
    storage1: 'iOS Keychain (Secure Enclave enabled)',
    storage2: 'Android Keystore (StrongBox / TEE)',
    storage3: 'Biometric unlock (Face ID / Touch ID / fingerprint)',
    storage4: 'Destroyed on app uninstall — no residue',
    derivationTitle: 'Key derivation',
    derivation1: 'BIP-39 seed phrase (12 / 24 words)',
    derivation2: 'BIP-32 / BIP-44 hierarchical deterministic',
    derivation3: 'Ed25519 (Solana / 1024)',
    derivation4: 'secp256k1 (EVM)',
    txTitle: 'Transaction security',
    tx1: 'Full content display before signing',
    tx2: 'On-chain simulation (balance / approval / NFT changes)',
    tx3: 'Real-time phishing domain check',
    tx4: 'Risky token / high-risk contract warnings',
    privacyTitle: 'Privacy',
    privacy1: 'No account system, no signup',
    privacy2: 'No KYC, no tracking',
    privacy3: 'RPC requests not reported to our servers',
    privacy4: 'Crash logs only sent with your consent',
    disclosureTitle: 'Found a security issue?',
    disclosureBody:
      'We have a public security disclosure policy and bug bounty. Researchers, please disclose responsibly.',
    disclosureEmail: 'security@1024wallet.com',
  },
};
