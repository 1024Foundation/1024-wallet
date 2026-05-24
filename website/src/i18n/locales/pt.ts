export default {
  langName: 'Português',
  meta: {
    title: '1024Wallet — Carteira Web3 multichain autocustodial',
    description:
      'Carteira multichain tudo-em-um com suporte a EVM, Solana e 1024. Autocustodial, segura, com navegador dApp e Swap integrados.',
    privacyTitle: 'Política de Privacidade — 1024Wallet',
    privacyDesc: 'Política de Privacidade da 1024Wallet',
    termsTitle: 'Termos de Serviço — 1024Wallet',
    termsDesc: 'Termos de Serviço da 1024Wallet',
    securityTitle: 'Segurança — 1024Wallet',
    securityDesc: 'A arquitetura de segurança multicamada da 1024Wallet',
  },
  nav: {
    features: 'Recursos',
    security: 'Segurança',
    how: 'Começar',
    faq: 'FAQ',
    download: 'Baixar',
  },
  hero: {
    badge: 'Multichain · Autocustodial · Código Aberto',
    titlePrefix: 'Mantenha seus ativos',
    titleAccent: 'em suas próprias mãos',
    subtitle:
      '1024Wallet é uma carteira Web3 multichain com suporte nativo a EVM, Solana e 1024. Suas chaves privadas nunca saem do seu dispositivo.',
    pill1: 'Sem cadastro',
    pill2: 'Criptografia local',
    pill3: '100% Código aberto',
  },
  chains: {
    label: 'Redes com suporte nativo',
  },
  features: {
    eyebrow: 'Por que 1024Wallet',
    title: 'Tudo para Web3',
    subtitle:
      'Da frase semente ao dApp, da transferência ao swap — um app faz tudo.',
    selfCustody: {
      title: 'Totalmente autocustodial',
      description:
        'Frase semente e chaves privadas criptografadas localmente com Keychain / Keystore — nunca enviadas.',
    },
    multichain: {
      title: 'Multichain unificada',
      description:
        'Contas EVM, Solana e 1024 em uma única interface — sem necessidade de múltiplos apps.',
    },
    browser: {
      title: 'Navegador dApp',
      description:
        'WebView integrado com injeção de provider — experiência nativa para qualquer dApp.',
    },
    walletconnect: {
      title: 'WalletConnect v2',
      description:
        'Conecte-se com segurança a dApps de desktop — escaneie um QR para assinar.',
    },
    swap: {
      title: 'Swap com um toque',
      description:
        '0x e Jupiter integrados para melhores cotações cross-chain — swap em segundos.',
    },
    securityFeature: {
      title: 'Centro de segurança',
      description:
        'Detecção de phishing, alertas de tokens arriscados, simulação de mempool — veja as consequências antes de assinar.',
    },
  },
  showcase: {
    eyebrow: 'Feito com cuidado',
    title: 'Cada detalhe pensado',
    subtitle: 'Interface escura · Tipografia grande · Visão clara dos ativos.',
    totalAssets: 'Ativos totais',
    send: 'Enviar',
    receive: 'Receber',
    swap: 'Swap',
    buy: 'Comprar',
    tokens: 'Tokens',
    nft: 'NFTs',
    activity: 'Atividade',
    swapTokens: 'Trocar tokens',
    youPay: 'Você paga',
    youReceive: 'Você recebe',
    slippage: 'Slippage',
    route: 'Rota',
    confirmSwap: 'Confirmar swap',
  },
  how: {
    eyebrow: 'Fácil de começar',
    title: 'Três passos para Web3',
    subtitle: 'Não precisa entender blockchain, nem ler tutorial.',
    step1: {
      title: 'Baixe o app',
      description:
        'Disponível em iOS e Android — instale via App Store ou Google Play.',
    },
    step2: {
      title: 'Crie ou importe',
      description:
        'Novos usuários recebem uma frase semente nova. Usuários existentes importam 12 ou 24 palavras.',
    },
    step3: {
      title: 'Use Web3',
      description:
        'Envie, receba, conecte a dApps, swap, assine — tudo em um app.',
    },
  },
  security: {
    eyebrow: 'Segurança',
    title1: 'Suas chaves,',
    title2: 'somente suas',
    body: 'A autocustódia não é apenas um slogan — a 1024Wallet é arquitetada para que seja impossível acessarmos seus ativos. Código aberto, criptografia local, sem dependência central.',
    cta: 'Ler o whitepaper de segurança completo',
    keychain: {
      title: 'Criptografia Keychain / Keystore',
      description:
        'Frase semente criptografada pelo módulo de segurança do sistema — destruída ao desinstalar o app ou trocar de dispositivo.',
    },
    noLeave: {
      title: 'Chaves nunca saem do dispositivo',
      description:
        'Sem backup na nuvem, sem armazenamento em servidor. Não detemos nem podemos acessar seus ativos.',
    },
    phishing: {
      title: 'Alertas de phishing e risco',
      description:
        'Verifica automaticamente a lista negra de domínios e o banco de dados de risco de tokens antes de assinar.',
    },
    simulation: {
      title: 'Simulação de transação',
      description:
        'Pré-visualize os efeitos on-chain: mudanças de saldo, aprovações — tudo claro antes de confirmar.',
    },
  },
  faq: {
    eyebrow: 'FAQ',
    title: 'Ainda tem dúvidas?',
    subtitle: 'As perguntas mais feitas, talvez ajudem.',
    contact: 'Ainda tem perguntas?',
    contactLink: 'Fale conosco',
    q1: {
      q: 'A 1024Wallet salva minha frase semente?',
      a: 'Não. A frase semente é criptografada com iOS Keychain / Android Keystore e armazenada no seu dispositivo. Nunca enviada — não conseguiríamos ver mesmo se quiséssemos.',
    },
    q2: {
      q: 'Se eu trocar de celular ou deletar o app, perco meus ativos?',
      a: 'Os ativos vivem on-chain, não no app. Basta restaurar com a mesma frase semente em um novo dispositivo. Sempre faça backup offline da sua frase semente.',
    },
    q3: {
      q: 'Quais cadeias são suportadas?',
      a: 'Atualmente Ethereum / Polygon / BNB Chain / Arbitrum / Optimism / Base e outras cadeias EVM, além de Solana e 1024. Mais por vir.',
    },
    q4: {
      q: 'Por que preciso autorizar / assinar?',
      a: 'Ações on-chain requerem a assinatura da sua chave privada. A 1024Wallet mostra o conteúdo completo, efeitos simulados e avisos de risco antes de assinar.',
    },
    q5: {
      q: 'É grátis?',
      a: 'Sim, totalmente grátis. As taxas de gas vão diretamente para os validadores da rede. Os agregadores de swap (0x / Jupiter) podem cobrar pequenas taxas de roteamento.',
    },
    q6: {
      q: 'É código aberto?',
      a: 'Sim. O código está hospedado no GitHub — a comunidade pode auditar cada linha que toca em chaves e assinaturas.',
    },
    q7: {
      q: 'Há diferenças entre iOS e Android?',
      a: 'Os recursos principais são idênticos. No Android, Solana suporta adicionalmente o MWA nativo (Mobile Wallet Adapter); o iOS usa WalletConnect.',
    },
  },
  cta: {
    titleLine1: 'Pronto para assumir o controle dos',
    titleAccent: 'seus ativos',
    titleLine2: '?',
    subtitle: 'Baixe a 1024Wallet agora e comece sua jornada Web3.',
  },
  footer: {
    tagline:
      '100% código aberto · Auto-custódia · Carteira Web3 multichain — EVM, Solana e 1024. Cada linha de código no GitHub.',
    product: 'Produto',
    resources: 'Recursos',
    legal: 'Jurídico',
    download: 'Baixar',
    features: 'Recursos',
    security: 'Segurança',
    faq: 'FAQ',
    help: 'Central de Ajuda',
    whitepaper: 'Whitepaper de Segurança',
    github: 'GitHub',
    brand: 'Recursos de Marca',
    privacy: 'Política de Privacidade',
    terms: 'Termos de Serviço',
    cookies: 'Cookies',
    rights: 'Todos os direitos reservados.',
    madeBy: 'Feito com ❤︎ pela 1024AI',
  },
  download: {
    iosSmall: 'Baixar na',
    iosBig: 'App Store',
    androidSmall: 'DISPONÍVEL NO',
    androidBig: 'Google Play',
    comingSoonTo: 'Em breve na',
  },
  github: {
    star: 'Estrelar no GitHub',
    view: 'Ver no GitHub',
    short: 'GitHub',
  },
  preLaunch: {
    note: 'Apps em breve. Estrele o repositório para receber notificação.',
  },
  privacy: {
    title: 'Política de Privacidade',
    updated: 'Última atualização: maio de 2026',
    overviewTitle: 'Visão geral',
    overviewBody:
      'A 1024Wallet é uma carteira cripto totalmente autocustodial. Nosso compromisso central: não coletamos, armazenamos ou acessamos suas chaves privadas, frases semente ou ativos.',
    notCollectTitle: 'O que não coletamos',
    notCollect1: 'Frases semente, chaves privadas, senhas',
    notCollect2: 'Vinculação entre endereços de carteira e contas em servidor',
    notCollect3: 'Informações pessoais (nome, email, telefone, etc.)',
    mayUseTitle: 'O que podemos usar',
    mayUse1: 'Logs de falha anônimos (somente com seu consentimento)',
    mayUse2: 'Estatísticas de uso agregadas e anônimas',
    mayUse3: 'Requisições a nós RPC de terceiros (necessárias para interação com cadeia)',
    contactTitle: 'Contato',
    contactBody: 'Para questões de privacidade, contate ',
    contactEmail: 'privacy@1024wallet.com',
  },
  terms: {
    title: 'Termos de Serviço',
    updated: 'Última atualização: maio de 2026',
    noticeTitle: 'Aviso',
    noticeBody:
      'Usar a 1024Wallet significa que você leu, entendeu e concordou com os termos a seguir. Se não concordar, por favor não use o aplicativo.',
    selfCustodyTitle: 'Aviso de autocustódia',
    selfCustodyBody:
      'A 1024Wallet é uma carteira não custodial. Você —e somente você— detém a frase semente e as chaves privadas. Uma vez perdidas, não podem ser recuperadas. Faça sempre backup offline da sua frase semente.',
    riskTitle: 'Isenção de risco',
    riskBody:
      'Os mercados cripto são voláteis com vários riscos on-chain (phishing, bugs em contratos, rug pulls). A 1024Wallet fornece ferramentas para identificar riscos, mas a decisão final e a assinatura são suas.',
    thirdPartyTitle: 'Serviços de terceiros',
    thirdPartyBody:
      'As dApps e agregadores de swap (0x, Jupiter, etc.) integrados no app são fornecidos por terceiros e regidos por seus próprios termos. Não nos responsabilizamos por serviços de terceiros.',
    contactTitle: 'Contato',
    contactBody: 'Para questões sobre os termos, contate ',
    contactEmail: 'legal@1024wallet.com',
  },
  openSource: {
    eyebrow: 'Código aberto',
    title1: 'Aberto por padrão.',
    title2: 'Sempre.',
    body: 'Quando você confia suas chaves privadas a um app, deveria poder ler seu código. Cada parte do 1024Wallet — lógica da wallet, criptografia, navegador dApp, router de swap — está pública no GitHub. Sem caixas-pretas. Sem binários fechados.',
    viewSource: 'Ver o código',
    point1: {
      title: 'Toda a lógica da wallet',
      description:
        'Cada linha de código está no GitHub para qualquer um ler, auditar ou fazer fork.',
    },
    point2: {
      title: 'Criptografia à vista',
      description:
        'Bibliotecas padrão (Noble, scure) — cada operação de assinatura é auditável.',
    },
    point3: {
      title: 'Sem dependências fechadas',
      description:
        'Todo pacote que usamos é código aberto. Zero SDKs proprietários na sua wallet.',
    },
    treeNote: 'Cada diretório acima é público — leia, compile, faça fork.',
  },
  securityPage: {
    eyebrow: 'Segurança',
    title1: 'Quatro camadas de defesa,',
    title2: 'para os seus ativos',
    subtitle:
      'A segurança na 1024Wallet não é um slogan — é um design full-stack da arquitetura, criptografia, UI até operações.',
    storageTitle: 'Armazenamento de chaves',
    storage1: 'iOS Keychain (Secure Enclave habilitado)',
    storage2: 'Android Keystore (StrongBox / TEE)',
    storage3: 'Desbloqueio biométrico (Face ID / Touch ID / digital)',
    storage4: 'Destruído ao desinstalar o app — sem resíduos',
    derivationTitle: 'Derivação de chaves',
    derivation1: 'Frase semente BIP-39 (12 / 24 palavras)',
    derivation2: 'BIP-32 / BIP-44 hierárquico determinístico',
    derivation3: 'Ed25519 (Solana / 1024)',
    derivation4: 'secp256k1 (EVM)',
    txTitle: 'Segurança de transação',
    tx1: 'Conteúdo completo exibido antes de assinar',
    tx2: 'Simulação on-chain (saldo / aprovação / mudanças de NFT)',
    tx3: 'Verificação de domínio de phishing em tempo real',
    tx4: 'Alertas de tokens arriscados / contratos de alto risco',
    privacyTitle: 'Privacidade',
    privacy1: 'Sem sistema de contas, sem cadastro',
    privacy2: 'Sem KYC, sem tracking',
    privacy3: 'Requisições RPC não reportadas aos nossos servidores',
    privacy4: 'Logs de falha enviados somente com seu consentimento',
    disclosureTitle: 'Encontrou um problema de segurança?',
    disclosureBody:
      'Temos uma política pública de divulgação de segurança e um programa de recompensas. Pesquisadores, por favor divulguem responsavelmente.',
    disclosureEmail: 'security@1024wallet.com',
  },
};
