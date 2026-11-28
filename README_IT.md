# Cadence Counter

[English](./README.md) | **Italiano**

**Cadence Counter** è un'app **100% local-first** di precisione per il conteggio e il tracciamento delle abitudini quotidiane, disponibile come **Web App**, **Progressive Web App (PWA)** installabile offline e **app nativa Android** tramite **Capacitor 8**.

Progettata con estetica *Architectural Tech Minimalism*, offre due temi completi (**Dark High-Tech** e **Light Kinetic**), 8 colori personalizzabili ad alto contrasto, supporto bilingue **Italiano / Inglese**, tasti volume fisici su Android, gesture swipe e un **backup locale cifrato AES-256-GCM** senza alcuna telemetria o dipendenza cloud.

---

## Screenshot

| Sistema in Standby — Dark High-Tech (EN) | Sistema in Standby — Light Kinetic (IT) | Impostazioni e Vault Cifrato (EN) |
| :---: | :---: | :---: |
| <img src="./docs/screenshots/standby-dark.jpg" alt="Vista Standby di Cadence Counter in tema Dark High-Tech" width="240" /> | <img src="./docs/screenshots/standby-light.jpg" alt="Vista Standby di Cadence Counter in tema Light Kinetic" width="240" /> | <img src="./docs/screenshots/settings-dark.jpg" alt="Impostazioni e Vault Cifrato di Cadence Counter in tema Dark High-Tech" width="240" /> |

---

## Funzionalità Principali

- **Contatori compatti ad alta leggibilità**: schede ottimizzate con categoria impilata sopra le cifre tabellari, barra di avanzamento GPU-accelerata (`scaleX`), obiettivo giornaliero opzionale, unità di misura e note personalizzate.
- **8 colori personalizzabili dual-theme**: *Ciano*, *Smeraldo*, *Blu*, *Viola*, *Ambra*, *Arancione*, *Rosa* e *Magenta*, calibrati per mantenere elevata leggibilità sia in tema scuro sia in tema chiaro, con suggerimento automatico per categoria.
- **Controllo rapido e flessibile**:
  - Modalità passo singolo (`+1`, `+5`, `+10`) oppure griglia multi-incremento (`+1 / +5 / +10`).
  - **Gesture Swipe** orizzontali direttamente sulle schede per incrementare/decrementare rapidamente.
  - **Tasti Volume Fisici**: su Android nativo (Capacitor) intercetta i tasti Volume Su/Giù tramite il plugin nativo dedicato `CadenceVolumeKeysPlugin` senza modificare il volume di sistema; su browser supporta i tasti freccia `↑/↓` e `+/-`.
  - **Feedback aptico** nativo (`@capacitor/haptics`) con fallback web (`navigator.vibrate`).
- **Filtri, ordinamento e modalità Standby**: filtro per categoria, filtro *Solo incompleti*, ordinamento ciclico (*Manuale*, *Progresso*, *Nome*, *Valore*) e vista *Standby* con preset rapidi quando non sono presenti contatori.
- **PWA offline completa**: Service Worker generato con Workbox (`vite-plugin-pwa`), cache offline delle risorse, banner di stato offline e pulsante di installazione integrato nell'intestazione.
- **Privacy 100% locale e backup cifrato**:
  - Tutti i dati restano sul dispositivo (`localStorage` / `sessionStorage`), zero tracciamento, zero server esterni.
  - Esportazione e ripristino di archivi `.cadence.json` cifrati localmente con **AES-256-GCM** e derivazione chiave **PBKDF2-SHA256** (210.000 iterazioni) protetti da password utente.
- **Bilingue IT / EN**: cambio lingua istantaneo con aggiornamento di interfaccia, etichette di accessibilità e notifiche.

---

## Stack Tecnologico

| Area | Tecnologie |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, Icone SVG personalizzate |
| PWA | `vite-plugin-pwa` (Workbox Service Worker + Web App Manifest) |
| Native Android | Capacitor 8 (`@capacitor/android`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor/status-bar`) + plugin nativo Java `CadenceVolumeKeysPlugin` |
| Sicurezza & Crypto | Web Crypto API (`AES-GCM` 256-bit + `PBKDF2-SHA256`), Android `allowBackup=false`, `usesCleartextTraffic=false`, minificazione R8 |
| Testing | Node.js Test Runner (`node:test`) + Testing Library (`@testing-library/react`) + `happy-dom` (61 test automatici) |

---

## Avvio Rapido in Locale

### Prerequisiti
- **Node.js 24 LTS** (Node.js 22+ supportato) con `npm`
- Per compilare l'app Android: **JDK 21** e **Android Studio** con Android SDK 36

### Installazione e sviluppo Web / PWA

```bash
# 1. Clona il repository
git clone https://github.com/<tuo-utente>/cadence-counter.git
cd cadence-counter

# 2. Installa le dipendenze
npm install

# 3. Avvia il server di sviluppo (http://localhost:3000)
npm run dev
```

Nessuna chiave API o file `.env` è necessario per eseguire l'applicazione in locale.

---

## Script Disponibili

| Comando | Descrizione |
| --- | --- |
| `npm run dev` | Avvia il server di sviluppo Vite sulla porta `3000` |
| `npm run lint` | Esegue il controllo statico TypeScript (`tsc --noEmit`) |
| `npm test` | Esegue l'intera suite di 61 test unitari, DOM e Capacitor |
| `npm run build` | Genera la build di produzione Web + PWA in `dist/` |
| `npm run preview` | Avvia l'anteprima locale della build di produzione |
| `npm run cap:sync` | Compila `dist/` e sincronizza asset e plugin nel progetto `android/` |
| `npm run cap:open` | Apre il progetto nativo in Android Studio |
| `npm run cap:android` | Esegue build + sync Capacitor + apertura in Android Studio |

---

## Build Android (Capacitor)

```bash
# Compila il bundle web e sincronizza il progetto Android
npm run cap:sync

# Apri il progetto Android in Android Studio per debug o emulatore
npm run cap:open
```

Per compilare un APK di debug da terminale (richiede Android SDK configurato):

```bash
cd android
./gradlew assembleDebug
```

Per la generazione del pacchetto firmato **Android App Bundle (`.aab`)** destinato a Google Play Console tramite GitHub Actions, consulta **[RELEASE.md](./RELEASE.md)**.

---

## Sicurezza, Privacy e Licenza

Cadence Counter non raccoglie dati personali e non invia informazioni a server esterni. Consulta **[SECURITY.md](./SECURITY.md)** per i dettagli tecnici e **[LICENSE](./LICENSE)** (licenza **MIT**).
