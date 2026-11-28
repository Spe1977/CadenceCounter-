# Guida al Rilascio — Cadence Counter (Google Play Store)

Questa guida descrive la configurazione dei segreti su GitHub e la procedura per generare un pacchetto **Android App Bundle (`.aab`)** firmato e pronto per la pubblicazione su Google Play Console tramite GitHub Actions (ID applicazione: `app.cadence.counter`).

---

## 1. Segreti GitHub Obbligatori

Configura i seguenti 4 segreti in **GitHub → Settings → Secrets and variables → Actions → New repository secret**:

| Nome Segreto | Descrizione |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Contenuto del file keystore di upload (`.jks`) codificato in Base64 su una singola riga. |
| `ANDROID_KEYSTORE_PASSWORD` | Password del keystore di upload (`storePassword`). |
| `ANDROID_KEY_ALIAS` | Alias della chiave di firma all'interno del keystore (`keyAlias`). |
| `ANDROID_KEY_PASSWORD` | Password della chiave privata associata all'alias (`keyPassword`). |

### Come generare `ANDROID_KEYSTORE_BASE64` in locale (senza committare file)

```bash
# Linux
base64 -w 0 upload-keystore.jks

# macOS
base64 -i upload-keystore.jks | tr -d '\n'
```

> **Sicurezza:** non committare mai file `.jks`, `.keystore`, `.p12`, `.b64` o `keystore.properties` nel repository. Tutti questi pattern sono bloccati in `.gitignore`. Il keystore viene decodificato solo in `${{ runner.temp }}` durante il job CI ed eliminato in ogni caso (`if: always()`).

---

## 2. Come Eseguire un Rilascio Play Store

1. Assicurati che `main` sia aggiornato e che i job **`web-verify`** e **`android-verify`** siano verdi.
2. Crea e pubblica un tag semantico nel formato stretto `vMAJOR.MINOR.PATCH` (es. `v1.0.0`):

```bash
git checkout main
git pull origin main
git tag v1.0.0
git push origin v1.0.0
```

La pipeline esegue automaticamente:
1. Verifica TypeScript (`npm run lint`), 61 test automatici (`npm test`) e build Web/PWA (`npm run build`).
2. Sincronizzazione Capacitor (`npm run cap:sync`) e controlli Gradle (`testDebugUnitTest`, `lintDebug`) nella cartella `android/`.
3. Calcolo automatico di:
   - `APP_VERSION_NAME = "1.0.0"`
   - `APP_VERSION_CODE = MAJOR * 10000 + MINOR * 100 + PATCH` (es. `v1.0.0` → `10000`, `v1.2.3` → `10203`)
4. Compilazione firmata `./gradlew bundleRelease` con minificazione R8 e riduzione risorse (`shrinkResources = true`).

---

## 3. Scaricare `.aab` Firmato e `mapping.txt`

1. Apri la scheda **Actions** del repository su GitHub e seleziona l'esecuzione del workflow **Web, Android CI & Play Store Release** avviata dal tag `vX.Y.Z`.
2. Attendi il completamento dei job **`web-verify`**, **`android-verify`** e **`release-bundle`**.
3. Nella sezione **Artifacts** in fondo alla pagina, scarica l'archivio `cadence-release-<versione>` (conservato per 14 giorni).
4. Estrai l'archivio: troverai entrambi i file richiesti da Google Play Console (estratti da `android/app/build/outputs/`):
   - **`app-release.aab`** — pacchetto firmato da caricare nella track desiderata (Internal / Closed / Production).
   - **`mapping.txt`** — file di deoffuscamento R8 da allegare nella stessa release in Play Console per leggere stack trace chiari in Android Vitals.

---

## 4. Sviluppo Locale Senza Segreti

Le build Web/PWA, i test automatici e le build Android di debug (`./gradlew assembleDebug`) funzionano senza alcuna variabile di firma configurata (`versionName = "1.0.0-dev"`, `versionCode = 1`). La firma viene richiesta esclusivamente dai task di rilascio (`bundleRelease` / `assembleRelease`), che falliscono immediatamente con un messaggio esplicito se manca una variabile `SIGNING_*`.
