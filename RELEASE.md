# Release Guide — Cadence Counter (Google Play Store)

This guide explains how to configure GitHub Actions secrets and build a signed **Android App Bundle (`.aab`)** ready for Google Play Console (application ID: `app.cadence.counter`).

---

## 1. Required GitHub Secrets

Configure the following 4 secrets under **GitHub → Settings → Secrets and variables → Actions → New repository secret**:

| Secret Name | Description |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Single-line Base64-encoded contents of your upload keystore (`.jks`). |
| `ANDROID_KEYSTORE_PASSWORD` | Upload keystore password (`storePassword`). |
| `ANDROID_KEY_ALIAS` | Signing key alias inside the keystore (`keyAlias`). |
| `ANDROID_KEY_PASSWORD` | Private key password for the alias (`keyPassword`). |

### Generate `ANDROID_KEYSTORE_BASE64` locally (never commit files)

```bash
# Linux
base64 -w 0 upload-keystore.jks

# macOS
base64 -i upload-keystore.jks | tr -d '\n'
```

> **Security:** Never commit `.jks`, `.keystore`, `.p12`, `.b64`, or `keystore.properties` files to the repository. All of these patterns are blocked in `.gitignore`. During CI runs, the keystore is decoded only inside `${{ runner.temp }}` and always removed afterward (`if: always()`).

---

## 2. Triggering a Play Store Release

1. Ensure `main` is up to date and both **`web-verify`** and **`android-verify`** jobs pass.
2. Create and push a semantic version tag matching `vMAJOR.MINOR.PATCH` (e.g., `v1.0.0`):

```bash
git checkout main
git pull origin main
git tag v1.0.0
git push origin v1.0.0
```

The CI/CD pipeline automatically:
1. Runs TypeScript type-checking (`npm run lint`), all 61 tests (`npm test`), and the Web/PWA production build (`npm run build`).
2. Syncs Capacitor (`npm run cap:sync`) and runs Gradle unit tests and Android Lint inside `android/`.
3. Computes deterministic Play Store versioning:
   - `APP_VERSION_NAME = "1.0.0"`
   - `APP_VERSION_CODE = MAJOR * 10000 + MINOR * 100 + PATCH` (e.g., `v1.0.0` → `10000`, `v1.2.3` → `10203`)
4. Builds the signed `./gradlew bundleRelease` bundle with R8 minification and resource shrinking enabled.

---

## 3. Downloading the Signed `.aab` and `mapping.txt`

1. Open the **Actions** tab on GitHub and select the **Web, Android CI & Play Store Release** run triggered by tag `vX.Y.Z`.
2. Wait for **`web-verify`**, **`android-verify`**, and **`release-bundle`** to succeed.
3. Under **Artifacts**, download `cadence-release-<version>` (retained for 14 days).
4. Extract the archive to find both files required by Google Play Console (from `android/app/build/outputs/`):
   - **`app-release.aab`** — signed bundle to upload to your target track (Internal / Closed / Production).
   - **`mapping.txt`** — R8 deobfuscation mapping file to attach to the same release for readable stack traces in Android Vitals.

---

## 4. Local Development Without Secrets

Web/PWA builds, automated tests, and Android debug builds (`./gradlew assembleDebug`) work with zero signing environment variables (`versionName = "1.0.0-dev"`, `versionCode = 1`). Signing variables are enforced only on release tasks (`bundleRelease` / `assembleRelease`), which fail fast with a clear error if any `SIGNING_*` variable is missing.
