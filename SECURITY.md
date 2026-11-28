# Policy di Sicurezza e Privacy — Cadence Counter

## Architettura Privacy-First

Cadence Counter è progettato per funzionare **interamente in locale** sul dispositivo dell'utente:

- **Zero telemetria e zero cloud**: nessun contatore, nota o preferenza viene inviato a server esterni o servizi di analisi.
- **Backup cifrato localmente**: i file di esportazione `.cadence.json` vengono cifrati sul dispositivo tramite Web Crypto API con **AES-256-GCM**, sale e IV casuali univoci ad ogni esportazione, AAD autenticato (`cadence-counter:v2`) e derivazione chiave **PBKDF2-SHA256** (210.000 iterazioni).
- **Validazione rigorosa dei dati**: i file di backup e i salvataggi locali applicano limiti massimi di dimensione (2 MB), numero massimo di contatori (500), limiti su lunghezze e valori numerici, deduplicazione degli ID e rifiuto immediato in caso di manomissione o schema non valido.
- **Hardening Android (Capacitor)**:
  - `android:allowBackup="false"` per evitare copie automatiche non cifrate su cloud.
  - `android:usesCleartextTraffic="false"` e `allowMixedContent: false`.
  - Minificazione R8 e riduzione risorse abilitate sulle build di rilascio, con firma gestita solo tramite segreti temporanei in CI (mai salvati nel repository).

---

## Versioni Supportate

| Versione | Supportata |
| --- | --- |
| `1.x` | Sì |

---

## Segnalare una Vulnerabilità

Se individui una potenziale vulnerabilità di sicurezza, **non aprire una Issue pubblica**.

1. Utilizza la funzione **Security → Report a vulnerability** (GitHub Private Vulnerability Reporting) del repository, se abilitata.
2. In alternativa, contatta privatamente il manutentore descrivendo:
   - Piattaforma coinvolta (Web, PWA o Android Capacitor) e versione.
   - Passi chiari per riprodurre il problema.
   - Impatto stimato ed eventuale proposta di correzione.

Risponderemo nel più breve tempo possibile per confermare la ricezione e coordinare la risoluzione.
