# Contributing to Cadence Counter

Thank you for your interest in contributing to **Cadence Counter**! This guide outlines the workflow and standards for submitting bug fixes, improvements, and new features.

---

## Development Workflow

1. Fork the repository and create a branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Install dependencies and launch the local dev server:
   ```bash
   npm install
   npm run dev
   ```
3. Keep code modular, strictly typed in TypeScript, and free of hardcoded UI strings.

---

## Required Checks Before Opening a Pull Request

Ensure all checks pass locally before opening a PR:

```bash
# TypeScript type check
npm run lint

# Full unit, DOM, and native bridge test suite
npm test

# Production Web + PWA build
npm run build
```

If your changes affect web code, native plugins, or mobile configuration, also sync the Android Capacitor project:

```bash
npm run cap:sync
```

---

## Project Conventions

- **Code & Localization**: keep source identifiers and technical comments in English; place all user-facing strings in `src/utils/i18n.ts` with complete **English (`en`)** and **Italian (`it`)** translations.
- **Dual Themes**: verify adequate WCAG AA contrast in both **Dark High-Tech** and **Light Kinetic** modes using Tailwind `dark:` variants.
- **Local-First Privacy**: do not introduce telemetry, tracking SDKs, or unnecessary network calls.
- **Tests**: include targeted regression tests under `src/test/` for every bug fix or new feature.
