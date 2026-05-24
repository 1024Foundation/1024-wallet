# 1024Wallet Landing Page

营销主页，使用 **Astro 5 + Tailwind CSS v4** 构建。位于 monorepo 的 `website/` 子目录，与 React Native 工程完全解耦。

## 本地开发

```sh
cd website
npm install        # 或 yarn / pnpm
npm run dev
```

打开 http://localhost:4321

## 构建

```sh
npm run build      # 输出到 dist/
npm run preview    # 本地预览 build 产物
```

## 部署到 Vercel

这个 landing 是 monorepo 中的子工程，**只需在 Vercel 上做一次配置**：

1. 在 Vercel Dashboard 点击 **Add New → Project**，导入这个仓库
2. 在 **Configure Project** 页面：
   - **Root Directory**：点 Edit，选择 `website`
   - **Framework Preset**：会自动识别为 Astro
   - **Build Command** / **Output Directory** 保持默认（`npm run build` / `dist`）
3. **Deploy**

之后：
- 把 Root Directory 设到 `website` 后，Vercel 默认只在该目录下文件改动时触发构建
- 对 RN 工程（`src/`, `ios/`, `android/`）的提交不会触发 web 部署
- 想自定义这条规则，可在 **Settings → Git → Ignored Build Step** 配置

## 目录结构

```
website/
├── src/
│   ├── pages/             # 文件即路由
│   │   └── index.astro
│   ├── layouts/
│   │   └── Layout.astro   # 共享 <head> / 字体 / SEO meta
│   ├── components/
│   │   ├── Hero.astro
│   │   ├── ChainBadges.astro
│   │   └── FeatureCard.astro
│   └── styles/
│       └── global.css     # Tailwind v4 + @theme 主题色
├── public/                # 静态资源（favicon、OG 图、.well-known）
├── astro.config.mjs
├── tsconfig.json
└── package.json
```

## 品牌色

定义在 `src/styles/global.css` 的 `@theme` 块，与 RN App 保持一致：

| Token | 值 |
|---|---|
| `--color-brand-dark` | `#111111` |
| `--color-brand-cyan` | `#4cf8f0` |
| `--color-brand-orange` | `#ff8127` |

Tailwind 用法：`bg-brand-dark` / `text-brand-cyan` / `bg-brand-orange/10`。

## 添加新页面

新增 `src/pages/xxx.astro` 即生成路由 `/xxx`。例如：

- `src/pages/privacy.astro` → `/privacy`
- `src/pages/security.astro` → `/security`

## 后续可加

- React island 用于交互（`@astrojs/react`），如根据 OS 切换 App Store / Google Play 按钮
- `@astrojs/sitemap` 自动生成 sitemap
- `public/.well-known/apple-app-site-association` 配置 Universal Links
- `public/.well-known/assetlinks.json` 配置 Android App Links
- i18n：用 `src/pages/[lang]/` 目录结构

## App 远程开关（Feature Flags）

RN App 启动时会拉取 `https://wallet.1024ex.com/config/features.json`，用它来决定运行时是否显示某些 Tab 或功能。**完全静态文件，不需要后端。**

### 现支持的开关

| 路径 | 类型 | 说明 |
|---|---|---|
| `tabs.ex` | boolean | 是否在底部 Tab 显示 **1024EX** |

### 切换开关的流程

1. 编辑 `website/public/config/features.json`，比如想隐藏 EX Tab：
   ```json
   {
     "version": 1,
     "updatedAt": "2026-05-23",
     "tabs": {
       "ex": false
     }
   }
   ```
2. `git commit` + `git push` → Vercel 自动重新部署（通常 ~1 分钟）
3. App 端用户的生效时间：
   - **新启动**：立即生效（启动时拉取）
   - **从后台切回前台**：立即生效（前台重拉）
   - **运行中**：边缘缓存最长 5 分钟（见 `vercel.json` 的 `s-maxage=300`），过期后下次拉取生效

### 缓存与可靠性策略

- 拉取失败时回退到 **MMKV 本地缓存** 的上次成功值
- 从未拉过时回退到代码里的 `DEFAULT_FLAGS`（保守默认，目前所有可关功能默认 `false`）
- 客户端 5 秒超时，绝不阻塞启动 UI
- Vercel 缓存头（见 `vercel.json`）：
  - `max-age=60` 客户端缓存 60 秒
  - `s-maxage=300` 边缘 CDN 缓存 5 分钟
  - `stale-while-revalidate=86400` 1 天内允许后台刷新时返回旧值

### 在另一个域名/预览环境测试

App 编译时通过环境变量覆盖：
```sh
REMOTE_CONFIG_URL=https://wallet-git-preview.vercel.app/config/features.json yarn ios
```

### 添加新开关

1. 在 `features.json` 加字段
2. 在 RN 端 `src/core/config/remoteFeatureFlags.ts` 的 `RemoteFeatureFlags` 接口和 `DEFAULT_FLAGS` 里加对应字段
3. 在使用处通过 `useFeatureFlagStore((s) => s.flags.xxx)` 订阅
