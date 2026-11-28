# Security & Privacy Policy — Cadence Counter

## Local-First Privacy Architecture

Cadence Counter is engineered to run **100% locally** on your device:

- **Zero telemetry & zero cloud**: no counters, notes, or preferences are ever transmitted to external servers or analytics services.
- **Client-side encrypted backups**: exported `.cadence.json` archives are encrypted on-device via the Web Crypto API using **AES-256-GCM**, unique random salt and IV per export, authenticated AAD (`cadence-counter:v2`), and **PBKDF2-SHA256** key derivation (210,000 iterations).
- **Strict input & schema validation**: backups and local storage enforce hard size limits (2 MB), maximum counter counts (500), string and numeric bounds, ID deduplication, and immediate rejection on tampering or malformed schemas.
- **Android Hardening (Capacitor)**:
  - `android:allowBackup="false"` to prevent unencrypted cloud backups.
  - `android:usesCleartextTraffic="false"` and `allowMixedContent: false`.
  - R8 minification and resource shrinking enabled for release builds, with signing credentials isolated in ephemeral CI runner storage (never committed).

---

## Supported Versions

| Version | Supported |
| --- | --- |
| `1.x` | Yes |

---

## Reporting a Vulnerability

If you discover a potential security issue, **please do not open a public issue**.

1. Use GitHub **Security → Report a vulnerability** (Private Vulnerability Reporting) when enabled.
2. Otherwise, contact the maintainer privately with:
   - Affected platform (Web, PWA, or Android Capacitor) and version.
   - Clear reproduction steps.
   - Estimated impact and any suggested remediation.

We will acknowledge receipt promptly and coordinate a fix.
