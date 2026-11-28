# Changelog

Tutte le modifiche rilevanti a **Cadence Counter** sono documentate in questo file secondo il formato [Keep a Changelog](https://keepachangelog.com/it/1.1.0/) e il [Semantic Versioning](https://semver.org/lang/it/).

## [1.0.0] - 2026-11-28

### Aggiunto
- **Core Contatori & Abitudini**: creazione, modifica, incremento/decremento rapido, azzeramento singolo e globale, vista *Standby* con preset rapidi e persistenza locale con salvataggio immediato alla chiusura della pagina (`pagehide` / `beforeunload`).
- **Schede compatte e personalizzazione colori**: 8 colori dedicati (*Ciano*, *Smeraldo*, *Blu*, *Viola*, *Ambra*, *Arancione*, *Rosa*, *Magenta*) ottimizzati per entrambi i temi, con badge categoria impilato sopra il contatore e visualizzazione completa di obiettivo giornaliero, unità e note.
- **Doppio Tema & Bilingue IT/EN**: temi **Dark High-Tech** e **Light Kinetic** con sincronizzazione barra di stato nativa e cambio lingua istantaneo Italiano/Inglese.
- **Filtri e Ordinamento**: filtro per categoria, filtro *Solo incompleti* e ordinamento ciclico (*Manuale*, *Progresso*, *Nome*, *Valore*).
- **Controlli Rapidi**: supporto **Gesture Swipe** sulle card, **Feedback Aptico** (nativo + web) e controllo tramite **Tasti Volume Fisici** su Android nativo (`CadenceVolumeKeysPlugin`) e frecce su browser.
- **PWA Offline**: manifesto Web App, icone maskable, Service Worker Workbox con caching risorse, indicatore di modalità offline e pulsante di installazione dedicato.
- **Progetto Nativo Android (Capacitor 8)**: integrazione `@capacitor/android`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor/status-bar`, gestione tasto Indietro Android, configurazione R8/ProGuard e workflow CI/CD Play Store (`.aab`).
- **Backup Locale Cifrato**: esportazione e ripristino di archivi `.cadence.json` cifrati client-side con **AES-256-GCM** e **PBKDF2-SHA256** (210.000 iterazioni) con validazione rigorosa dello schema.
- **Suite di Test Completa**: 61 test automatici tra logica, storage, colori dual-theme, componenti DOM, PWA e bridge nativo Capacitor.
