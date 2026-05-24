# iOS TestFlight Distribution Guide

This guide walks a maintainer through publishing **1024 Wallet** to TestFlight so external testers can install it on their iPhones.

> **Important**: TestFlight requires an active Apple Developer Program membership (USD $99 / year for individuals, $299 / year for organizations).

---

## 1. One-time setup

### 1.1 Apple Developer account

1. Go to <https://developer.apple.com/programs/enroll/> and enroll your Apple ID.
2. Wait for Apple to approve enrollment (usually 24–48 hours).
3. Once approved, sign in to <https://developer.apple.com/account>.

### 1.2 App Store Connect record

1. Open <https://appstoreconnect.apple.com/apps>.
2. Click **+** → **New App**.
3. Fill in:
   - **Platform**: iOS
   - **Name**: `1024 Wallet`
   - **Primary Language**: English (U.S.)
   - **Bundle ID**: register a new one matching the project. Currently the iOS project uses bundle ID **`com.chain1024.wallet`** (see `ios/Wallet1024/Info.plist`). If you change it, also update the Xcode project.
   - **SKU**: `1024-wallet-ios` (any unique string)
4. Submit. The app now exists in App Store Connect.

### 1.3 Certificates & profiles (let Xcode manage them)

1. Open `ios/Wallet1024.xcworkspace` in **Xcode**.
2. Select the **Wallet1024** target → **Signing & Capabilities**.
3. ✅ Enable **Automatically manage signing**.
4. **Team**: select the team your Apple ID belongs to.
5. **Bundle Identifier**: `com.chain1024.wallet` (must match App Store Connect).

Xcode will automatically create the **iOS Development**, **iOS Distribution**, and **Provisioning Profile** entries for you.

---

## 2. Each-release process

### 2.1 Bump version & build number

In Xcode → target **Wallet1024** → **General**:

- **Version** (`CFBundleShortVersionString`): e.g. `0.0.1`
- **Build** (`CFBundleVersion`): increment every upload (e.g. `1`, `2`, `3`…)

Or via CLI:

```sh
# From repo root
cd ios
agvtool new-marketing-version 0.0.1   # version string
agvtool new-version -all 2            # build number
```

### 2.2 Install pods (if dependencies changed)

```sh
yarn pod:install
```

### 2.3 Archive

In Xcode:

1. Set the run destination at the top to **Any iOS Device (arm64)** (not a simulator).
2. Menu **Product → Archive**.
3. Wait for the build to finish (5–15 minutes).
4. The **Organizer** window opens automatically when archiving finishes.

> If Archive is greyed out, you have a Simulator selected as destination. Switch to **Any iOS Device**.

### 2.4 Upload to App Store Connect

In the Organizer (Xcode menu **Window → Organizer** if it didn't open):

1. Select the latest archive.
2. Click **Distribute App**.
3. Choose **App Store Connect** → **Next**.
4. Choose **Upload** → **Next**.
5. Keep the default options (✅ Strip Swift symbols, ✅ Upload your app's symbols, ✅ Manage Version and Build Number).
6. Click **Upload**.

Upload takes 2–10 minutes. After it succeeds, Apple processes the build for another 10–30 minutes before it appears in TestFlight.

### 2.5 Enable in TestFlight

1. Open <https://appstoreconnect.apple.com/apps> → your app → **TestFlight** tab.
2. Wait for the new build to change from **Processing** to **Ready to Submit**.
3. Click the build → fill in **Export Compliance** (most wallets use only standard HTTPS encryption → answer "Yes" then "Yes, exempt" under the standard cryptography questions, but **verify with your legal counsel** — wallets sometimes need an ERN).
4. Add testers:
   - **Internal Testing** (up to 100, must be App Store Connect users on your team): no Apple review needed, available immediately.
   - **External Testing** (up to 10,000 by email or via public link): first build requires Apple Beta Review (~24 hours).

### 2.6 Public TestFlight link

For a public link (anyone with the URL can join):

1. **TestFlight** → **External Testing** → create a group → **+ Public Link**.
2. Copy the resulting URL.
3. Update the README in this repo: replace _"Coming soon"_ next to **iOS / TestFlight** with the public link.

---

## 3. Automating with Fastlane (optional)

For one-command uploads, add [Fastlane](https://fastlane.tools/). A minimal `ios/fastlane/Fastfile`:

```ruby
default_platform(:ios)

platform :ios do
  desc "Push a new beta build to TestFlight"
  lane :beta do
    increment_build_number(xcodeproj: "Wallet1024.xcodeproj")
    build_app(workspace: "Wallet1024.xcworkspace", scheme: "Wallet1024")
    upload_to_testflight(skip_waiting_for_build_processing: true)
  end
end
```

Then a release becomes:

```sh
cd ios
bundle exec fastlane beta
```

Authentication uses an **App Store Connect API key** stored in `~/.appstoreconnect/private_keys/` — see <https://docs.fastlane.tools/app-store-connect-api/>.

---

## 4. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `No account for team "XXXX"` | Xcode → Settings → Accounts → add your Apple ID and download manual profiles. |
| `No profiles for 'com.chain1024.wallet'` | In Signing & Capabilities, toggle "Automatically manage signing" off then on. |
| `ITMS-90189: Redundant Binary Upload` | Bump the **Build** number (CFBundleVersion). |
| `ITMS-90683: Missing Purpose String` | Add `NSCameraUsageDescription` / `NSFaceIDUsageDescription` etc. to `Info.plist`. |
| Build stuck on **Processing** > 1 hour | Usually transient on Apple's side; rarely an export compliance issue. Check the Activity tab. |

---

## 5. Reference

- App Store Connect: <https://appstoreconnect.apple.com>
- Apple Developer Portal: <https://developer.apple.com/account>
- TestFlight overview: <https://developer.apple.com/testflight/>
- React Native iOS release docs: <https://reactnative.dev/docs/publishing-to-app-store>
