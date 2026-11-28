# Linee Guida per Contribuire a Cadence Counter

Grazie per il tuo interesse nel contribuire a **Cadence Counter**! Questa guida descrive il flusso consigliato per proporre correzioni, miglioramenti e nuove funzionalità.

---

## Flusso di Lavoro

1. Esegui un fork del repository e crea un branch dedicato a partire da `main`:
   ```bash
   git checkout -b feat/nome-funzionalita
   ```
2. Installa le dipendenze e avvia l'ambiente locale:
   ```bash
   npm install
   npm run dev
   ```
3. Applica le modifiche mantenendo il codice modulare, tipizzato (TypeScript strict) e privo di stringhe hardcoded nell'interfaccia.

---

## Verifiche Obbligatorie Prima della Pull Request

Prima di aprire una Pull Request, assicurati che tutti i controlli seguenti passino senza errori:

```bash
# Controllo tipi TypeScript
npm run lint

# Suite completa di test unitari, DOM e native bridge
npm test

# Build di produzione Web + PWA
npm run build
```

Se la modifica riguarda il codice web, plugin nativi o la configurazione mobile, sincronizza anche il progetto Android:

```bash
npm run cap:sync
```

---

## Convenzioni del Progetto

- **Codice & Identificatori**: nomi di file, simboli, tipi e commenti tecnici in inglese; tutte le etichette UI e i messaggi utente devono essere centralizzati in `src/utils/i18n.ts` sia in **Italiano (`it`)** sia in **Inglese (`en`)**.
- **Doppio Tema**: ogni componente grafico deve mantenere contrasto adeguato sia in **Dark High-Tech** sia in **Light Kinetic** (usando token Tailwind con varianti `dark:`).
- **Privacy Local-First**: non introdurre telemetria, SDK di tracciamento o chiamate di rete non necessarie.
- **Test**: ogni bug risolto o nuova funzionalità deve includere test mirati nella cartella `src/test/`.
