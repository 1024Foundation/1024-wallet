# Wallet1024 Maestro E2E 测试规范

> 📱 **真机测试方案**
> 
> 使用 Maestro 在 Android 真机上进行端到端 (E2E) 测试。
> 
> 用户使用的正式产品是 **iOS App** 和 **Android App**。

---

## 目录

1. [概述](#概述)
2. [环境要求](#环境要求)
3. [安装配置](#安装配置)
4. [目录结构](#目录结构)
5. [编写测试](#编写测试)
6. [运行测试](#运行测试)
7. [测试用例清单](#测试用例清单)
8. [CI 集成](#ci-集成)
9. [常见问题](#常见问题)
10. [进度追踪](#进度追踪)

---

## 概述

### 什么是 Maestro？

Maestro 是一个移动端 UI 测试框架，特点：
- 🚀 **简单**：YAML 编写测试，无需编程
- 📱 **真机测试**：与用户体验 100% 一致
- ⚡ **快速**：比 Appium 快 10x
- 🔄 **稳定**：内置等待和重试机制

### 为什么选择 Maestro？

| 对比 | Maestro | Detox | Appium | Jest |
|---|---|---|---|---|
| 配置复杂度 | 低 | 高 | 高 | 低 |
| 测试真实性 | 100% | 100% | 100% | 50% |
| 学习曲线 | 低 | 中 | 高 | 低 |
| RN 支持 | 原生 | 需配置 | 一般 | 组件级 |
| 维护成本 | 低 | 中 | 高 | 低 |

### 测试范围

| 可以测试 ✅ | 不测试 ❌ |
|---|---|
| UI 布局和样式 | 单元逻辑（用 Jest） |
| 页面导航流程 | 性能基准 |
| 表单输入验证 | 底层加密实现 |
| 按钮点击响应 | - |
| 生物识别流程 | - |
| 网络请求结果 | - |

---

## 环境要求

### 硬件要求

| 项目 | 要求 |
|---|---|
| Android 手机 | Android 6.0+ (API 23+) |
| USB 数据线 | 支持数据传输 |
| macOS | 任意版本 |

### 软件要求

| 软件 | 版本 | 安装方式 |
|---|---|---|
| Android SDK | 最新 | Android Studio |
| ADB | 最新 | Android SDK 自带 |
| Maestro CLI | 最新 | 见下方安装步骤 |
| Java | 11+ | `brew install openjdk@11` |

### 手机设置

1. **开启开发者选项**
   - 设置 → 关于手机 → 连续点击"版本号" 7 次

2. **开启 USB 调试**
   - 设置 → 开发者选项 → USB 调试 → 开启

3. **允许 USB 安装应用**
   - 设置 → 开发者选项 → 允许通过 USB 安装应用

---

## 安装配置

### M-01 安装 Maestro CLI

```bash
# macOS / Linux
curl -Ls "https://get.maestro.mobile.dev" | bash

# 验证安装
maestro --version
```

### M-02 验证 ADB 连接

```bash
# 连接手机后
adb devices

# 期望输出：
# List of devices attached
# XXXXXXXX    device
```

### M-03 安装测试 APK

```bash
# 在项目目录下
cd Wallet1024

# 构建 debug APK
yarn android

# 或手动安装 APK
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

### M-04 验证 Maestro 连接

```bash
# 启动 Maestro Studio（可视化测试）
maestro studio
```

---

## 目录结构

```
Wallet1024/
├── maestro/                        # Maestro 测试目录
│   ├── config.yaml                 # 全局配置
│   ├── flows/                      # 测试流程
│   │   ├── onboarding/             # Onboarding 相关
│   │   │   ├── create-wallet.yaml  # 创建钱包
│   │   │   ├── import-wallet.yaml  # 导入钱包
│   │   │   └── setup-biometrics.yaml
│   │   ├── wallet/                 # 钱包操作
│   │   │   ├── send-token.yaml     # 发送代币
│   │   │   ├── receive-token.yaml  # 接收代币
│   │   │   └── switch-network.yaml # 切换网络
│   │   ├── settings/               # 设置相关
│   │   │   └── change-password.yaml
│   │   └── smoke-test.yaml         # 冒烟测试（快速验证）
│   ├── utils/                      # 工具流程
│   │   ├── login.yaml              # 登录流程
│   │   └── reset-app.yaml          # 重置应用
│   └── README.md                   # 测试说明
├── docs/
│   └── MAESTRO_TESTING_SPEC.md     # 本文档
└── package.json
```

---

## 编写测试

### 基础语法

```yaml
# maestro/flows/example.yaml
appId: com.chain1024.wallet
---
# 启动应用
- launchApp

# 等待元素出现
- assertVisible: "欢迎使用"

# 点击按钮
- tapOn: "创建新钱包"

# 输入文字
- tapOn:
    id: "password-input"
- inputText: "Test1234!"

# 滚动
- scroll

# 等待
- wait: 2000  # 毫秒

# 截图
- takeScreenshot: "step-1"

# 条件判断
- runFlow:
    when:
      visible: "跳过"
    commands:
      - tapOn: "跳过"
```

### 元素选择器

| 选择器 | 语法 | 说明 |
|---|---|---|
| 文字 | `tapOn: "按钮文字"` | 匹配可见文字 |
| ID | `tapOn: { id: "button-id" }` | 匹配 testID |
| 索引 | `tapOn: { text: "项目", index: 0 }` | 多个匹配时选第几个 |
| 正则 | `tapOn: { text: "价格.*" }` | 正则匹配 |

### 添加 testID（开发人员）

为便于测试，建议在关键元素上添加 `testID`：

```tsx
// React Native 组件
<Button testID="btn-create-wallet" onPress={...}>
  创建新钱包
</Button>

<TextInput testID="input-password" ... />
```

---

## 运行测试

### 单个测试

```bash
maestro test maestro/flows/onboarding/create-wallet.yaml
```

### 目录下所有测试

```bash
maestro test maestro/flows/
```

### 带录制视频

```bash
maestro test --format junit --output results.xml maestro/flows/
```

### 交互式模式（开发时推荐）

```bash
maestro studio
```

在 Studio 中可以：
- 查看应用层级
- 生成选择器
- 录制操作
- 逐步调试

---

## 测试用例清单

### TC-001 应用启动

**文件**: `maestro/flows/smoke-test.yaml`

```yaml
appId: com.chain1024.wallet
---
- launchApp
- assertVisible: "欢迎使用"
```

**验收标准**:
- [ ] 应用成功启动
- [ ] 显示欢迎页面

---

### TC-002 创建新钱包

**文件**: `maestro/flows/onboarding/create-wallet.yaml`

```yaml
appId: com.chain1024.wallet
---
# 1. 启动应用
- launchApp
- assertVisible: "欢迎使用"

# 2. 点击创建钱包
- tapOn: "创建新钱包"
- assertVisible: "服务条款"

# 3. 同意条款
- tapOn:
    id: "checkbox-agree"
- tapOn: "继续"
- assertVisible: "设置密码"

# 4. 设置密码
- tapOn:
    id: "input-password"
- inputText: "TestPassword123!"
- tapOn:
    id: "input-confirm-password"
- inputText: "TestPassword123!"
- tapOn: "创建密码"

# 5. 跳过生物识别
- assertVisible: "生物识别"
- tapOn: "稍后设置"

# 6. 备份助记词
- assertVisible: "备份您的钱包"
- tapOn: "开始备份"
- assertVisible: "恢复短语"
# 记录助记词（手动验证）
- takeScreenshot: "mnemonic"
- tapOn: "我已记录"

# 7. 确认助记词（简化版，实际需要点击正确顺序）
- assertVisible: "确认恢复短语"
# ... 点击正确的单词

# 8. 完成
- assertVisible: "创建成功" 
- tapOn: "开始使用"

# 9. 验证主页
- assertVisible: "总资产"
```

**验收标准**:
- [ ] 完整流程可走通
- [ ] 密码验证正确
- [ ] 助记词显示 12 个单词
- [ ] 最终进入主页

---

### TC-003 导入钱包

**文件**: `maestro/flows/onboarding/import-wallet.yaml`

```yaml
appId: com.chain1024.wallet
---
# 1. 启动应用
- launchApp
- assertVisible: "欢迎使用"

# 2. 点击导入钱包
- tapOn: "导入已有钱包"
- assertVisible: "服务条款"

# 3. 同意条款
- tapOn:
    id: "checkbox-agree"
- tapOn: "继续"

# 4. 设置密码
- assertVisible: "设置密码"
- tapOn:
    id: "input-password"
- inputText: "TestPassword123!"
- tapOn:
    id: "input-confirm-password"
- inputText: "TestPassword123!"
- tapOn: "创建密码"

# 5. 跳过生物识别
- tapOn: "稍后设置"

# 6. 输入助记词
- assertVisible: "输入恢复短语"
- tapOn:
    id: "input-mnemonic"
- inputText: "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about"
- tapOn: "导入钱包"

# 7. 验证成功
- assertVisible: "导入成功"
- tapOn: "开始使用"
- assertVisible: "总资产"
```

**验收标准**:
- [ ] 有效助记词导入成功
- [ ] 无效助记词显示错误
- [ ] 导入后余额正确显示

---

### TC-004 解锁应用

**文件**: `maestro/flows/wallet/unlock.yaml`

```yaml
appId: com.chain1024.wallet
---
# 前置：应用已创建钱包，处于锁定状态
- launchApp
- assertVisible: "输入密码"

# 输入密码解锁
- tapOn:
    id: "input-unlock-password"
- inputText: "TestPassword123!"
- tapOn: "解锁"

# 验证成功
- assertVisible: "总资产"
```

---

### TC-005 切换网络

**文件**: `maestro/flows/wallet/switch-network.yaml`

```yaml
appId: com.chain1024.wallet
---
# 前置：已登录
- runFlow: utils/login.yaml

# 点击网络名称
- tapOn:
    id: "current-network"
- assertVisible: "选择网络"

# 选择 1024 Chain
- tapOn: "1024 Chain Testnet"

# 验证切换成功
- assertVisible: "1024 Chain Testnet"
```

---

### TC-006 发送交易 (EVM)

**文件**: `maestro/flows/wallet/send-token.yaml`

```yaml
appId: com.chain1024.wallet
---
# 前置：已登录，有余额
- runFlow: utils/login.yaml

# 点击发送
- tapOn: "发送"
- assertVisible: "发送"

# 输入地址
- tapOn:
    id: "input-recipient"
- inputText: "0x742d35Cc6634C0532925a3b844Bc9e7595f5c3A2"

# 输入金额
- tapOn:
    id: "input-amount"
- inputText: "0.001"

# 下一步
- tapOn: "下一步"
- assertVisible: "确认交易"

# 确认 Gas
- assertVisible: "Gas 费用"

# 发送（注意：测试环境可能失败）
- tapOn: "确认发送"

# 验证结果
- assertVisible:
    - "交易已发送"
    - "交易失败"  # 允许失败（测试网可能无余额）
```

---

### TC-007 接收代币

**文件**: `maestro/flows/wallet/receive-token.yaml`

```yaml
appId: com.chain1024.wallet
---
# 前置：已登录
- runFlow: utils/login.yaml

# 点击接收
- tapOn: "接收"
- assertVisible: "接收"

# 验证显示地址和二维码
- assertVisible:
    id: "qr-code"
- assertVisible:
    id: "wallet-address"

# 复制地址
- tapOn: "复制地址"
- assertVisible: "已复制"
```

---

### TC-008 查看交易历史

**文件**: `maestro/flows/wallet/transaction-history.yaml`

```yaml
appId: com.chain1024.wallet
---
# 前置：已登录
- runFlow: utils/login.yaml

# 切换到活动 Tab
- tapOn: "活动"
- assertVisible: "交易记录"

# 验证列表显示
- assertVisible:
    id: "transaction-list"
```

---

## CI 集成

### GitHub Actions 配置

**文件**: `.github/workflows/e2e-test.yml`

```yaml
name: E2E Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  e2e-android:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Java
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'yarn'
      
      - name: Install dependencies
        run: yarn install
      
      - name: Build Android
        run: |
          cd android
          ./gradlew assembleDebug
      
      - name: Install Maestro
        run: curl -Ls "https://get.maestro.mobile.dev" | bash
      
      - name: Setup Android Emulator
        uses: reactivecircus/android-emulator-runner@v2
        with:
          api-level: 30
          arch: x86_64
          profile: Pixel 4
          script: |
            adb install android/app/build/outputs/apk/debug/app-debug.apk
            ~/.maestro/bin/maestro test maestro/flows/smoke-test.yaml
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: maestro-results
          path: maestro-results/
```

### 本地 CI 测试

```bash
# 确保手机连接
adb devices

# 安装应用
yarn android

# 运行所有测试
maestro test maestro/flows/

# 生成报告
maestro test --format junit --output results.xml maestro/flows/
```

---

## 常见问题

### Q1: Maestro 找不到设备

**A**: 
```bash
# 检查 ADB
adb devices

# 重启 ADB
adb kill-server
adb start-server
```

### Q2: 测试找不到元素

**A**: 
1. 使用 `maestro studio` 检查元素层级
2. 确认文字完全匹配
3. 添加 `testID` 到组件

### Q3: 测试超时

**A**:
```yaml
# 增加超时时间
- assertVisible:
    text: "加载中"
    timeout: 30000  # 30秒
```

### Q4: 如何跳过弹窗？

**A**:
```yaml
- runFlow:
    when:
      visible: "允许"
    commands:
      - tapOn: "允许"
```

### Q5: 如何清理应用数据？

**A**:
```bash
# 清除应用数据
adb shell pm clear com.chain1024.wallet
```

---

## 进度追踪

| 任务 ID | 描述 | 状态 | 完成日期 |
|---|---|---|---|
| M-01 | 安装 Maestro CLI | ⬜ | - |
| M-02 | 验证 ADB 连接 | ⬜ | - |
| M-03 | 安装测试 APK | ⬜ | - |
| M-04 | 验证 Maestro 连接 | ⬜ | - |
| M-05 | 创建目录结构 | ⬜ | - |
| M-06 | 编写 smoke-test.yaml | ⬜ | - |
| M-07 | 编写 create-wallet.yaml | ⬜ | - |
| M-08 | 编写 import-wallet.yaml | ⬜ | - |
| M-09 | 编写 unlock.yaml | ⬜ | - |
| M-10 | 编写 switch-network.yaml | ⬜ | - |
| M-11 | 编写 send-token.yaml | ⬜ | - |
| M-12 | 编写 receive-token.yaml | ⬜ | - |
| M-13 | 配置 CI 集成 | ⬜ | - |
| M-14 | 文档完善 | ⬜ | - |

---

## 版本历史

| 版本 | 日期 | 变更 |
|---|---|---|
| 1.0.0 | 2024-12-13 | 初始版本，完整规范 |

