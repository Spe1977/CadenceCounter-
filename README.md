# Cadence Counter

**English** | [Italiano](./README_IT.md)

**Cadence Counter** is a precision, **100% local-first** counter and habit cadence tracker built for **Web**, installable offline **PWA**, and native **Android (Capacitor 8)**.

Designed around an *Architectural Tech Minimalism* aesthetic, it features dual high-contrast themes (**Dark High-Tech** and **Light Kinetic**), 8 customizable dual-theme accent colors, instant **English / Italian** localization, physical hardware volume key support on Android, swipe gestures, and an **AES-256-GCM encrypted local backup vault** with zero cloud tracking.

---

## Screenshots

| System Standby — Dark High-Tech (EN) | System Standby — Light Kinetic (IT) | Settings & Encrypted Vault (EN) |
| :---: | :---: | :---: |
| <img src="./docs/screenshots/standby-dark.jpg" alt="Cadence Counter Standby view in Dark High-Tech theme" width="240" /> | <img src="./docs/screenshots/standby-light.jpg" alt="Cadence Counter Standby view in Light Kinetic theme" width="240" /> | <img src="./docs/screenshots/settings-dark.jpg" alt="Cadence Counter Settings and Encrypted Local Vault in Dark High-Tech theme" width="240" /> |

---

## Key Features

- **Compact, high-legibility counter cards**: streamlined layout with category badge stacked above tabular digits, GPU-accelerated progress bar (`scaleX`), optional daily goal, custom unit, and subtitle notes.
- **8 dual-theme custom accent colors**: *Cyan*, *Emerald*, *Blue*, *Purple*, *Amber*, *Orange*, *Rose*, and *Magenta*, tuned for crisp contrast in both dark and light modes with automatic category defaults.
- **Fast, tactile input methods**:
  - Single-step mode (`+1`, `+5`, `+10`) or multi-step grid (`+1 / +5 / +10`).
  - **Horizontal Swipe Gestures** directly on cards for fluid counting.
  - **Hardware Volume Keys**: on native Android (Capacitor), intercepts physical Volume Up/Down presses via the custom `CadenceVolumeKeysPlugin` without altering system media volume; on desktop browsers, supports `↑/↓` arrow keys and `+/-`.
  - **Haptic Feedback**: native Android haptics (`@capacitor/haptics`) with automatic web fallback (`navigator.vibrate`).
- **Filters, sorting & Standby mode**: category filter chips, *Incomplete only* toggle, cyclic sorting (*Manual*, *Progress*, *Name*, *Value*), and a *System Standby* view with one-tap presets when no counters are active.
- **Offline-ready PWA**: Workbox Service Worker (`vite-plugin-pwa`), precached static assets, live offline indicator banner, and header install button.
- **100% local privacy & encrypted backups**:
  - All data stays strictly on your device (`localStorage` / `sessionStorage`) — zero telemetry, zero external servers.
  - Export and restore `.cadence.json` archives encrypted locally with **AES-256-GCM** and **PBKDF2-SHA256** (210,000 iterations) using your own password.
- **Bilingual EN / IT**: instant live language switching for all labels, accessibility descriptions, and feedback toasts.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, Custom SVG Icons |
| PWA | `vite-plugin-pwa` (Workbox Service Worker + Web App Manifest) |
| Native Android | Capacitor 8 (`@capacitor/android`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor/status-bar`) + custom Java plugin `CadenceVolumeKeysPlugin` |
| Security & Crypto | Web Crypto API (`AES-GCM` 256-bit + `PBKDF2-SHA256`), Android `allowBackup=false`, `usesCleartextTraffic=false`, R8 minification |
| Testing | Node.js Test Runner (`node:test`) + Testing Library (`@testing-library/react`) + `happy-dom` (61 automated tests) |

---

## Quick Start

### Prerequisites
- **Node.js 24 LTS** (Node.js 22+ supported) with `npm`
- For Android builds: **JDK 21** and **Android Studio** with Android SDK 36

### Local Web & PWA Development

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/cadence-counter.git
cd cadence-counter

# 2. Install dependencies
npm install

# 3. Start the development server (http://localhost:3000)
npm run dev
```

No API keys or `.env` configuration are required to run Cadence Counter locally.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `3000` |
| `npm run lint` | Run strict TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Run all 61 unit, DOM, PWA, and Capacitor native bridge tests |
| `npm run build` | Build production Web + PWA bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run cap:sync` | Build `dist/` and sync web assets & plugins into `android/` |
| `npm run cap:open` | Open the native Android project in Android Studio |
| `npm run cap:android` | Build, sync Capacitor, and open Android Studio |

---

## Android Build (Capacitor)

```bash
# Build web bundle and sync into the Android project
npm run cap:sync

# Open Android Studio to run on a physical device or emulator
npm run cap:open
```

To build a debug APK from the terminal (requires Android SDK configured):

```bash
cd android
./gradlew assembleDebug
```

For signed **Android App Bundle (`.aab`)** releases to Google Play Console via GitHub Actions, see **[RELEASE.md](./RELEASE.md)**.

---

## Project Structure

```text
cadence-counter/
├── .github/
│   ├── ISSUE_TEMPLATE/         # Bug report & feature request templates
│   ├── pull_request_template.md
│   └── workflows/
│       └── android-ci.yml      # Web CI + Android CI + Play Store (.aab) release
├── android/                    # Native Android project managed by Capacitor 8
│   └── app/src/main/java/app/cadence/counter/
│       ├── MainActivity.java           # Plugin registration + volume key interception
│       └── CadenceVolumeKeysPlugin.java # JS ↔ Android bridge for physical volume keys
├── docs/
│   └── screenshots/            # App screenshots embedded in README
├── public/                     # PWA icons (192, 512, maskable, apple-touch-icon, SVG)
├── src/
│   ├── components/             # Modular UI (Header, CounterCard, CounterSheetModal, SettingsView, ...)
│   ├── hooks/                  # PWA install prompt & online/offline status hooks
│   ├── test/                   # 61 automated tests (logic, storage, colors, UI, native bridge)
│   ├── types/                  # Immutable TypeScript domain models
│   └── utils/                  # Counter logic, AES-256-GCM backup, colors, i18n, native bridge
├── capacitor.config.ts         # Capacitor configuration (app.cadence.counter)
├── vite.config.ts              # Vite + Workbox PWA configuration
├── CHANGELOG.md
├── CONTRIBUTING.md
├── README_IT.md
├── RELEASE.md
└── SECURITY.md
```

---

## Security & Privacy

Cadence Counter collects zero telemetry and never transmits personal data to external servers. See **[SECURITY.md](./SECURITY.md)** for full details on backup cryptography, Android hardening, and vulnerability reporting.

---

## License

Distributed under the **MIT License**. See **[LICENSE](./LICENSE)** for details.
