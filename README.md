# Cadence Counter

**Cadence Counter** è un'app **local-first** di precisione per il conteggio e il tracciamento delle abitudini quotidiane, disponibile come **Web App**, **Progressive Web App (PWA)** installabile offline e **app nativa Android** tramite **Capacitor 8**.

Progettata con estetica *Architectural Tech Minimalism*, offre due temi completi (**Dark High-Tech** e **Light Kinetic**), 8 colori personalizzabili ad alto contrasto, supporto bilingue **Italiano / Inglese** e un sistema di **backup locale cifrato AES-256-GCM** senza alcuna telemetria o dipendenza cloud.

---

## Funzionalità Principali

- **Contatori compatti ad alta leggibilità**: schede ottimizzate con categoria impilata sopra le cifre tabellari, barra di avanzamento GPU-accelerata (`scaleX`), obiettivo giornaliero opzionale, unità di misura e note personalizzate.
- **8 colori personalizzabili dual-theme**: *Ciano*, *Smeraldo*, *Blu*, *Viola*, *Ambra*, *Arancione*, *Rosa* e *Magenta*, calibrati per mantenere elevata leggibilità sia in tema scuro sia in tema chiaro, con suggerimento automatico per categoria.
- **Controllo rapido e flessibile**:
  - Modalità passo singolo (`+1`, `+5`, `+10`) oppure griglia multi-incremento (`+1 / +5 / +10`).
  - **Gesture Swipe** orizzontali direttamente sulle schede per incrementare/decrementare rapidamente.
  - **Tasti Volume Fisici**: su Android nativo (Capacitor) intercetta i tasti Volume Su/Giù tramite plugin nativo dedicato `CadenceVolumeKeysPlugin` senza modificare il volume di sistema; su browser supporta i tasti freccia `↑/↓` e `+/-`.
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
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, Lucide Icons |
| PWA | `vite-plugin-pwa` (Workbox Service Worker + Web App Manifest) |
| Native Android | Capacitor 8 (`@capacitor/android`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor/status-bar`) + plugin nativo Java `CadenceVolumeKeysPlugin` |
| Sicurezza & Crypto | Web Crypto API (`AES-GCM` 256-bit + `PBKDF2-SHA256`), Android `allowBackup=false`, `usesCleartextTraffic=false`, R8 minification |
| Testing | Node.js Test Runner (`node:test`) + Testing Library (`@testing-library/react`) + `happy-dom` (61 test automatici) |

---

## Avvio Rapido in Locale

### Prerequisiti
- **Node.js 22+** (e `npm`)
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

Per la generazione del pacchetto firmato **Android App Bundle (`.aab`)** destinato a Google Play Console tramite GitHub Actions, consulta la guida dedicata in **[RELEASE.md](./RELEASE.md)**.

---

## Struttura del Progetto

```text
cadence-counter/
├── .github/
│   ├── ISSUE_TEMPLATE/         # Template segnalazione bug e proposte funzionalità
│   ├── pull_request_template.md
│   └── workflows/
│       └── android-ci.yml      # CI Web + Android + Release Play Store (.aab)
├── android/                    # Progetto nativo Android generato da Capacitor 8
│   └── app/src/main/java/app/cadence/counter/
│       ├── MainActivity.java           # Registrazione plugin + intercettazione tasti volume
│       └── CadenceVolumeKeysPlugin.java # Bridge JS ↔ Android per tasti volume fisici
├── public/                     # Icone PWA (192, 512, maskable, apple-touch-icon, SVG)
├── src/
│   ├── components/             # UI modulare (Header, CounterCard, CounterSheetModal, SettingsView, ...)
│   ├── hooks/                  # Hook PWA installazione e stato connessione online/offline
│   ├── test/                   # Suite di 61 test (logica, storage, colori, UI, native bridge)
│   ├── types/                  # Modelli TypeScript immutabili
│   └── utils/                  # Logica contatori, crittografia backup, colori, i18n, bridge nativo
├── capacitor.config.ts         # Configurazione Capacitor (app.cadence.counter)
├── vite.config.ts              # Configurazione Vite + Workbox PWA
├── CHANGELOG.md
├── CONTRIBUTING.md
├── RELEASE.md
└── SECURITY.md
```

---

## Sicurezza e Privacy

Cadence Counter non raccoglie dati personali e non trasmette informazioni verso server esterni. I dettagli su crittografia dei backup, protezione Android e segnalazione vulnerabilità sono descritti in **[SECURITY.md](./SECURITY.md)**.

---

## Licenza

Distribuito con licenza **MIT**. Consulta il file **[LICENSE](./LICENSE)** per i dettagli completi.
