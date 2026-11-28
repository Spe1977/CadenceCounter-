# Changelog

All notable changes to **Cadence Counter** are documented in this file following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-11-28

### Added
- **Core Counter & Habit Engine**: create, edit, fast increment/decrement, single and global reset, *System Standby* view with quick presets, and debounced local persistence with guaranteed synchronous flush on page close (`pagehide` / `beforeunload`).
- **Compact Cards & 8 Dual-Theme Colors**: streamlined counter cards with stacked category badge, daily goal + unit + subtitle display, and 8 high-contrast accent colors (*Cyan*, *Emerald*, *Blue*, *Purple*, *Amber*, *Orange*, *Rose*, *Magenta*).
- **Dual Themes & Bilingual EN / IT**: **Dark High-Tech** and **Light Kinetic** themes with native Android status bar synchronization and live English/Italian language switching.
- **Filtering & Sorting**: category filter bar, *Incomplete only* filter, and cyclic sorting (*Manual*, *Progress*, *Name*, *Value*).
- **Tactile & Hardware Controls**: horizontal **Swipe Gestures** on cards, native + web **Haptic Feedback**, and **Physical Hardware Volume Keys** via the custom Android Capacitor plugin (`CadenceVolumeKeysPlugin`) plus keyboard arrow fallback on web.
- **Offline PWA**: Web App Manifest, maskable icons, Workbox Service Worker caching, offline status indicator, and integrated install prompt button.
- **Native Android Shell (Capacitor 8)**: `@capacitor/android`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor/status-bar`, hardware Back navigation handling, R8/ProGuard keep rules, and automated GitHub Actions Play Store `.aab` pipeline.
- **Encrypted Local Vault**: client-side export/restore of `.cadence.json` backups encrypted with **AES-256-GCM** and **PBKDF2-SHA256** (210,000 iterations) with strict schema validation.
- **Automated Test Suite**: 61 unit, DOM, PWA, and Capacitor native bridge tests.
