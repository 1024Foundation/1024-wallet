# Maestro E2E 测试

## 快速开始

### 1. 安装 Maestro

```bash
curl -Ls "https://get.maestro.mobile.dev" | bash
```

### 2. 连接 Android 手机

- 开启 USB 调试
- 用数据线连接电脑
- 验证连接：`adb devices`

### 3. 安装应用

```bash
yarn android
```

### 4. 运行测试

```bash
# 冒烟测试
maestro test maestro/flows/smoke-test.yaml

# 所有测试
maestro test maestro/flows/

# 交互式模式
maestro studio
```

## 目录结构

```
maestro/
├── config.yaml          # 全局配置
├── flows/               # 测试流程
│   ├── smoke-test.yaml  # 冒烟测试
│   ├── onboarding/      # Onboarding 测试
│   ├── wallet/          # 钱包操作测试
│   └── settings/        # 设置测试
└── utils/               # 工具流程
```

## 详细文档

查看 [MAESTRO_TESTING_SPEC.md](../docs/MAESTRO_TESTING_SPEC.md)

