import type { CounterCategory, CounterColor, Language, SortMode } from '../types/cadence';

export interface Translations {
  appName: string;
  appSub: string;
  languageGroupAria: string;
  categoryFiltersAria: string;
  settingsAria: string;
  homeAria: string;
  backAria: string;
  activeCountersTitle: string;
  activeCountLabel: (count: number) => string;
  completedLabel: (pct: number) => string;
  filterIncompleteAria: string;
  sortCountersAria: string;
  sortLabels: Record<SortMode, string>;
  filterActiveLabel: string;
  allCategory: (count: number) => string;
  categories: Record<CounterCategory, string>;
  newButton: string;
  newCounterAria: string;
  newCounterCta: string;
  counterOptionsAria: (name: string) => string;
  decreaseAria: (name: string) => string;
  increaseByAria: (name: string, step: number) => string;
  menuEdit: string;
  menuReset: string;
  menuDelete: string;
  privacyTitle: string;
  privacyBody: string;
  standbyCoreReady: string;
  standbyTitle: string;
  standbySubtitle: string;
  standbyTouchHud: string;
  standbyPulse: string;
  presetHydrationShort: string;
  presetHydrationFull: string;
  presetHydrationSubtitle: string;
  presetHydrationUnit: string;
  presetWorkoutShort: string;
  presetWorkoutFull: string;
  presetWorkoutSubtitle: string;
  presetReadingShort: string;
  presetReadingFull: string;
  presetReadingSubtitle: string;
  emptyFilterTitle: string;
  emptyFilterReset: string;
  sheetCreateTitle: string;
  sheetEditTitle: string;
  sheetNameLabel: string;
  sheetNamePlaceholder: string;
  sheetCategoryLabel: string;
  sheetColorLabel: string;
  colors: Record<CounterColor, string>;
  sheetStepLabel: string;
  sheetGoalLabel: string;
  sheetGoalPlaceholder: string;
  sheetUnitLabel: string;
  sheetUnitPlaceholder: string;
  sheetSubtitleLabel: string;
  sheetSubtitlePlaceholder: string;
  sheetMultiStepLabel: string;
  sheetMultiStepHint: string;
  sheetCreateSubmit: string;
  sheetEditSubmit: string;
  sheetCloseAria: string;
  validationNameRequired: string;
  validationStepInvalid: string;
  validationGoalInvalid: string;
  settingsTitle: string;
  sectionAppearance: string;
  themeTitle: string;
  themeDesc: string;
  themeDark: string;
  themeLight: string;
  sectionControls: string;
  volumeTitle: string;
  volumeDesc: string;
  swipeTitle: string;
  swipeDesc: string;
  hapticsTitle: string;
  hapticsDesc: string;
  sectionBackup: string;
  backupTitle: string;
  backupDesc: string;
  exportBackup: string;
  restoreBackup: string;
  backupExportModalTitle: string;
  backupExportModalDesc: string;
  backupImportModalTitle: string;
  backupImportModalDesc: (fileName: string) => string;
  backupPasswordLabel: string;
  backupPasswordPlaceholder: string;
  backupConfirmPasswordLabel: string;
  backupConfirmPasswordPlaceholder: string;
  backupShowPasswordAria: string;
  backupHidePasswordAria: string;
  backupExportSubmit: string;
  backupImportSubmit: string;
  backupWorking: string;
  backupPasswordRequired: string;
  backupPasswordTooShort: string;
  backupPasswordMismatch: string;
  backupWrongPassword: string;
  sectionDanger: string;
  dangerWarning: string;
  resetAllTitle: string;
  resetAllDesc: string;
  resetAllBtn: string;
  deleteAllTitle: string;
  deleteAllDesc: string;
  deleteAllBtn: string;
  confirmCancel: string;
  confirmResetAllTitle: string;
  confirmResetAllDesc: string;
  confirmResetAllAction: string;
  confirmDeleteAllTitle: string;
  confirmDeleteAllDesc: string;
  confirmDeleteAllAction: string;
  toastCreated: (name: string) => string;
  toastUpdated: (name: string) => string;
  toastReset: (name: string) => string;
  toastDeleted: (name: string) => string;
  toastResetAllDone: string;
  toastDeleteAllDone: string;
  toastBackupExported: string;
  toastBackupRestored: (count: number) => string;
  toastBackupError: string;
  toastBackupTooLarge: string;
  toastSortChanged: (label: string) => string;
  toastFilterIncompleteOn: string;
  toastFilterIncompleteOff: string;
  swipeHint: string;
  pwaInstallBtn: string;
  pwaInstallAria: string;
  pwaInstallIosAria: string;
  pwaIosGuideTitle: string;
  pwaIosStep1: string;
  pwaIosStep2: string;
  pwaIosStep3: string;
  pwaIosClose: string;
  pwaOfflineBanner: string;
}

const IT: Translations = {
  appName: 'CADENCE',
  appSub: 'COUNTER',
  languageGroupAria: 'Selezione lingua',
  categoryFiltersAria: 'Filtri categoria',
  settingsAria: 'Impostazioni di sistema',
  homeAria: 'Torna ai contatori',
  backAria: 'Torna indietro',
  activeCountersTitle: 'Contatori Attivi',
  activeCountLabel: (count) => (count === 1 ? '1 attivo' : `${count} attivi`),
  completedLabel: (pct) => `${pct}% completato`,
  filterIncompleteAria: 'Filtra solo incompleti',
  sortCountersAria: 'Ordina contatori',
  sortLabels: {
    manual: 'Manuale',
    progress: 'Progresso',
    name: 'Nome A-Z',
    value: 'Valore',
  },
  filterActiveLabel: 'Solo incompleti',
  allCategory: (count) => `Tutti (${count})`,
  categories: {
    hydration: 'Idratazione',
    reading: 'Lettura',
    fitness: 'Fitness',
    mindfulness: 'Mindfulness',
    custom: 'Altro',
  },
  newButton: 'NUOVO',
  newCounterAria: 'Nuovo contatore',
  newCounterCta: '+ Nuovo Contatore',
  counterOptionsAria: (name) => `Opzioni contatore ${name}`,
  decreaseAria: (name) => `Diminuisci ${name}`,
  increaseByAria: (name, step) => `Aumenta ${name} di ${step}`,
  menuEdit: 'Modifica Dettagli',
  menuReset: 'Azzera Contatore',
  menuDelete: 'Elimina Contatore',
  privacyTitle: 'CADENCE V1.0 • PRIVACY LOCALE',
  privacyBody:
    'Tutti i dati rimangono salvati esclusivamente sul tuo dispositivo. Nessuna tracciatura cloud.',
  standbyCoreReady: 'Core Engine • Ready',
  standbyTitle: 'SISTEMA IN STANDBY',
  standbySubtitle: '[ NESSUN CONTATORE ATTIVO ]',
  standbyTouchHud: 'Tocca HUD',
  standbyPulse: 'Pulse Standby',
  presetHydrationShort: 'Idratazione',
  presetHydrationFull: 'Idratazione Quotidiana',
  presetHydrationSubtitle: '250ml • Obiettivo: 8',
  presetHydrationUnit: 'bicchiere',
  presetWorkoutShort: 'Allenamento',
  presetWorkoutFull: 'Sessione Allenamento',
  presetWorkoutSubtitle: 'Set rapido (+5 reps)',
  presetReadingShort: 'Lettura',
  presetReadingFull: 'Focus & Pagine Lette',
  presetReadingSubtitle: 'Sessione attiva',
  emptyFilterTitle: 'Nessun contatore corrisponde al filtro attivo.',
  emptyFilterReset: 'Mostra tutti',
  sheetCreateTitle: 'Inizializza Contatore',
  sheetEditTitle: 'Modifica Contatore',
  sheetNameLabel: 'Etichetta / Nome Registro',
  sheetNamePlaceholder: 'es. Serie Palestra, Volume Pagine, Caffè',
  sheetCategoryLabel: 'Categoria',
  sheetColorLabel: 'Colore Contatore',
  colors: {
    cyan: 'Ciano',
    emerald: 'Smeraldo',
    blue: 'Blu',
    purple: 'Viola',
    amber: 'Ambra',
    orange: 'Arancione',
    rose: 'Rosa',
    fuchsia: 'Magenta',
  },
  sheetStepLabel: 'Passo di incremento predefinito (DELTA)',
  sheetGoalLabel: 'Obiettivo giornaliero (opzionale)',
  sheetGoalPlaceholder: 'es. 8',
  sheetUnitLabel: 'Unità (opzionale)',
  sheetUnitPlaceholder: 'es. pag, reps, min',
  sheetSubtitleLabel: 'Nota / Sottotitolo (opzionale)',
  sheetSubtitlePlaceholder: 'es. 250ml • Sessione attiva',
  sheetMultiStepLabel: 'Griglia multi-incremento (+1 / +5 / +10)',
  sheetMultiStepHint: 'Mostra pulsanti rapidi multipli nella scheda',
  sheetCreateSubmit: 'Inizia Tracciamento',
  sheetEditSubmit: 'Salva Modifiche',
  sheetCloseAria: 'Chiudi pannello',
  validationNameRequired: 'Inserisci un nome per il contatore.',
  validationStepInvalid: 'Il passo di incremento deve essere almeno 1.',
  validationGoalInvalid: "L'obiettivo deve essere maggiore di zero.",
  settingsTitle: 'Impostazioni',
  sectionAppearance: 'Aspetto',
  themeTitle: 'Tema Interfaccia',
  themeDesc: "Scegli lo stile visivo dell'applicazione",
  themeDark: 'Dark High-Tech',
  themeLight: 'Light Kinetic',
  sectionControls: 'Controlli & Interazione',
  volumeTitle: 'Tasti Volume Fisici',
  volumeDesc: 'Usa i tasti volume o frecce ↑/↓ per incrementare o decrementare.',
  swipeTitle: 'Gesture Swipe',
  swipeDesc: 'Scorri sulle schede per conteggi rapidi e fluidi.',
  hapticsTitle: 'Feedback Aptico',
  hapticsDesc: 'Vibrazione leggera ad ogni pressione o scatto del contatore.',
  sectionBackup: 'Backup & Sicurezza',
  backupTitle: 'Archivio Locale Cifrato',
  backupDesc:
    'Esporta o ripristina un archivio cifrato in locale (AES-256-GCM + PBKDF2) protetto dalla tua password. Nessuna trasmissione cloud.',
  exportBackup: 'Esporta Backup Cifrato',
  restoreBackup: 'Ripristina Backup',
  backupExportModalTitle: 'Proteggi Backup con Password',
  backupExportModalDesc:
    'Il file sarà cifrato localmente con AES-256-GCM. Conserva questa password: senza di essa non sarà possibile decifrare il backup.',
  backupImportModalTitle: 'Sblocca Backup Cifrato',
  backupImportModalDesc: (fileName) =>
    `Inserisci la password usata durante la creazione di "${fileName}".`,
  backupPasswordLabel: 'Password di cifratura',
  backupPasswordPlaceholder: 'Minimo 6 caratteri',
  backupConfirmPasswordLabel: 'Conferma password',
  backupConfirmPasswordPlaceholder: 'Ripeti la password',
  backupShowPasswordAria: 'Mostra password',
  backupHidePasswordAria: 'Nascondi password',
  backupExportSubmit: 'Cifra ed Esporta',
  backupImportSubmit: 'Decifra e Ripristina',
  backupWorking: 'Elaborazione...',
  backupPasswordRequired: 'Inserisci la password per continuare.',
  backupPasswordTooShort: 'La password deve contenere almeno 6 caratteri.',
  backupPasswordMismatch: 'Le password non coincidono.',
  backupWrongPassword: 'Password errata o file manomesso. Riprova.',
  sectionDanger: 'Zona Pericolo',
  dangerWarning:
    'Attenzione: le azioni seguenti sono irreversibili e comportano la perdita permanente dei dati selezionati.',
  resetAllTitle: 'Azzera tutti i contatori',
  resetAllDesc: 'Riporta a zero tutti i valori mantenendo i profili esistenti.',
  resetAllBtn: 'Azzera tutti',
  deleteAllTitle: 'Elimina tutto',
  deleteAllDesc: 'Cancella definitivamente tutti i contatori, la cronologia e le impostazioni.',
  deleteAllBtn: 'Elimina tutto',
  confirmCancel: 'Annulla',
  confirmResetAllTitle: 'Azzera tutti i contatori',
  confirmResetAllDesc:
    'Tutti i valori verranno riportati a zero. I profili e le etichette rimarranno invariati.',
  confirmResetAllAction: 'Azzera contatori',
  confirmDeleteAllTitle: 'Elimina tutto',
  confirmDeleteAllDesc:
    'Questa azione è irreversibile: tutti i contatori, i dati e le impostazioni locali verranno eliminati definitivamente.',
  confirmDeleteAllAction: 'Elimina tutto',
  toastCreated: (name) => `Contatore "${name}" inizializzato`,
  toastUpdated: (name) => `"${name}" aggiornato`,
  toastReset: (name) => `"${name}" azzerato`,
  toastDeleted: (name) => `"${name}" eliminato`,
  toastResetAllDone: 'Tutti i contatori sono stati azzerati',
  toastDeleteAllDone: 'Tutti i dati locali sono stati eliminati',
  toastBackupExported: 'Backup cifrato esportato con successo',
  toastBackupRestored: (count) => `Backup ripristinato (${count} contatori)`,
  toastBackupError: 'File di backup non valido o corrotto',
  toastBackupTooLarge: 'File di backup troppo grande (limite 2 MB)',
  toastSortChanged: (label) => `Ordinamento: ${label}`,
  toastFilterIncompleteOn: 'Filtro attivo: solo contatori incompleti',
  toastFilterIncompleteOff: 'Filtro disattivato: tutti i contatori',
  swipeHint: 'Swipe → + / ← -',
  pwaInstallBtn: 'Installa',
  pwaInstallAria: 'Installa Cadence Counter come app',
  pwaInstallIosAria: 'Come installare Cadence Counter su iPhone o iPad',
  pwaIosGuideTitle: 'Installa su iPhone / iPad',
  pwaIosStep1: 'Tocca il pulsante Condividi nella barra di Safari.',
  pwaIosStep2: 'Scorri verso il basso e seleziona "Aggiungi alla schermata Home".',
  pwaIosStep3: 'Conferma con "Aggiungi" per aprire Cadence a schermo intero anche offline.',
  pwaIosClose: 'Ho capito',
  pwaOfflineBanner: 'Modalità offline — Dati locali attivi',
};

const EN: Translations = {
  appName: 'CADENCE',
  appSub: 'COUNTER',
  languageGroupAria: 'Language selector',
  categoryFiltersAria: 'Category filters',
  settingsAria: 'System settings',
  homeAria: 'Back to counters',
  backAria: 'Go back',
  activeCountersTitle: 'Active Counters',
  activeCountLabel: (count) => (count === 1 ? '1 active' : `${count} active`),
  completedLabel: (pct) => `${pct}% completed`,
  filterIncompleteAria: 'Filter incomplete counters',
  sortCountersAria: 'Sort counters',
  sortLabels: {
    manual: 'Manual',
    progress: 'Progress',
    name: 'Name A-Z',
    value: 'Value',
  },
  filterActiveLabel: 'Incomplete only',
  allCategory: (count) => `All (${count})`,
  categories: {
    hydration: 'Hydration',
    reading: 'Reading',
    fitness: 'Fitness',
    mindfulness: 'Mindfulness',
    custom: 'Other',
  },
  newButton: 'NEW',
  newCounterAria: 'New counter',
  newCounterCta: '+ New Counter',
  counterOptionsAria: (name) => `Counter options for ${name}`,
  decreaseAria: (name) => `Decrease ${name}`,
  increaseByAria: (name, step) => `Increase ${name} by ${step}`,
  menuEdit: 'Edit Details',
  menuReset: 'Reset Counter',
  menuDelete: 'Delete Counter',
  privacyTitle: 'CADENCE V1.0 • LOCAL PRIVACY',
  privacyBody:
    'All data stays stored exclusively on your device. Zero cloud tracking.',
  standbyCoreReady: 'Core Engine • Ready',
  standbyTitle: 'SYSTEM STANDBY',
  standbySubtitle: '[ NO ACTIVE COUNTERS ]',
  standbyTouchHud: 'Touch HUD',
  standbyPulse: 'Pulse Standby',
  presetHydrationShort: 'Hydration',
  presetHydrationFull: 'Daily Hydration',
  presetHydrationSubtitle: '250ml • Goal: 8',
  presetHydrationUnit: 'glass',
  presetWorkoutShort: 'Workout',
  presetWorkoutFull: 'Workout Session',
  presetWorkoutSubtitle: 'Quick set (+5 reps)',
  presetReadingShort: 'Reading',
  presetReadingFull: 'Focus & Pages Read',
  presetReadingSubtitle: 'Active session',
  emptyFilterTitle: 'No counters match the current filter.',
  emptyFilterReset: 'Show all',
  sheetCreateTitle: 'Initialize Counter',
  sheetEditTitle: 'Edit Counter',
  sheetNameLabel: 'Register Label / Name',
  sheetNamePlaceholder: 'e.g. Gym Sets, Pages Read, Espresso',
  sheetCategoryLabel: 'Category',
  sheetColorLabel: 'Counter Color',
  colors: {
    cyan: 'Cyan',
    emerald: 'Emerald',
    blue: 'Blue',
    purple: 'Violet',
    amber: 'Amber',
    orange: 'Orange',
    rose: 'Rose',
    fuchsia: 'Magenta',
  },
  sheetStepLabel: 'Default increment step (DELTA)',
  sheetGoalLabel: 'Daily goal (optional)',
  sheetGoalPlaceholder: 'e.g. 8',
  sheetUnitLabel: 'Unit (optional)',
  sheetUnitPlaceholder: 'e.g. pag, reps, min',
  sheetSubtitleLabel: 'Subtitle / Note (optional)',
  sheetSubtitlePlaceholder: 'e.g. 250ml • Active session',
  sheetMultiStepLabel: 'Multi-step grid (+1 / +5 / +10)',
  sheetMultiStepHint: 'Show multiple quick-increment buttons on card',
  sheetCreateSubmit: 'Start Tracking',
  sheetEditSubmit: 'Save Changes',
  sheetCloseAria: 'Close panel',
  validationNameRequired: 'Please enter a counter name.',
  validationStepInvalid: 'Increment step must be at least 1.',
  validationGoalInvalid: 'Goal must be greater than zero.',
  settingsTitle: 'Settings',
  sectionAppearance: 'Appearance',
  themeTitle: 'Interface Theme',
  themeDesc: 'Choose the visual style of the application',
  themeDark: 'Dark High-Tech',
  themeLight: 'Light Kinetic',
  sectionControls: 'Controls & Interaction',
  volumeTitle: 'Hardware Volume Keys',
  volumeDesc: 'Use device volume or ↑/↓ arrow keys to increment or decrement.',
  swipeTitle: 'Swipe Gestures',
  swipeDesc: 'Swipe horizontally on cards for quick, fluid counting.',
  hapticsTitle: 'Haptic Feedback',
  hapticsDesc: 'Light vibration on every press or counter tick.',
  sectionBackup: 'Backup & Security',
  backupTitle: 'Encrypted Local Vault',
  backupDesc:
    'Export or restore a locally encrypted vault (AES-256-GCM + PBKDF2) protected by your password. Zero cloud transmission.',
  exportBackup: 'Export Encrypted Backup',
  restoreBackup: 'Restore Backup',
  backupExportModalTitle: 'Protect Backup with Password',
  backupExportModalDesc:
    'Your file will be encrypted locally using AES-256-GCM. Remember this password: without it, the backup cannot be recovered.',
  backupImportModalTitle: 'Unlock Encrypted Backup',
  backupImportModalDesc: (fileName) =>
    `Enter the password used when creating "${fileName}".`,
  backupPasswordLabel: 'Encryption password',
  backupPasswordPlaceholder: 'At least 6 characters',
  backupConfirmPasswordLabel: 'Confirm password',
  backupConfirmPasswordPlaceholder: 'Re-enter password',
  backupShowPasswordAria: 'Show password',
  backupHidePasswordAria: 'Hide password',
  backupExportSubmit: 'Encrypt & Export',
  backupImportSubmit: 'Decrypt & Restore',
  backupWorking: 'Processing...',
  backupPasswordRequired: 'Please enter a password to continue.',
  backupPasswordTooShort: 'Password must be at least 6 characters long.',
  backupPasswordMismatch: 'Passwords do not match.',
  backupWrongPassword: 'Incorrect password or tampered file. Please try again.',
  sectionDanger: 'Danger Zone',
  dangerWarning:
    'Warning: the actions below are irreversible and permanently remove the selected data.',
  resetAllTitle: 'Reset all counters',
  resetAllDesc: 'Reset every value to zero while keeping existing profiles.',
  resetAllBtn: 'Reset all',
  deleteAllTitle: 'Delete everything',
  deleteAllDesc: 'Permanently erase all counters, history, and local settings.',
  deleteAllBtn: 'Delete all',
  confirmCancel: 'Cancel',
  confirmResetAllTitle: 'Reset all counters',
  confirmResetAllDesc:
    'All counter values will be set back to zero. Labels and profiles will stay intact.',
  confirmResetAllAction: 'Reset counters',
  confirmDeleteAllTitle: 'Delete everything',
  confirmDeleteAllDesc:
    'This action is irreversible: all counters, local data, and settings will be permanently erased.',
  confirmDeleteAllAction: 'Delete all',
  toastCreated: (name) => `Counter "${name}" initialized`,
  toastUpdated: (name) => `"${name}" updated`,
  toastReset: (name) => `"${name}" reset to zero`,
  toastDeleted: (name) => `"${name}" deleted`,
  toastResetAllDone: 'All counters have been reset to zero',
  toastDeleteAllDone: 'All local data has been erased',
  toastBackupExported: 'Encrypted backup exported successfully',
  toastBackupRestored: (count) => `Backup restored (${count} counters)`,
  toastBackupError: 'Invalid or corrupted backup file',
  toastBackupTooLarge: 'Backup file exceeds the 2 MB limit',
  toastSortChanged: (label) => `Sort order: ${label}`,
  toastFilterIncompleteOn: 'Filter active: incomplete counters only',
  toastFilterIncompleteOff: 'Filter cleared: showing all counters',
  swipeHint: 'Swipe → + / ← -',
  pwaInstallBtn: 'Install',
  pwaInstallAria: 'Install Cadence Counter as an app',
  pwaInstallIosAria: 'How to install Cadence Counter on iPhone or iPad',
  pwaIosGuideTitle: 'Install on iPhone / iPad',
  pwaIosStep1: 'Tap the Share button in the Safari toolbar.',
  pwaIosStep2: 'Scroll down and tap "Add to Home Screen".',
  pwaIosStep3: 'Confirm with "Add" to launch Cadence full-screen even offline.',
  pwaIosClose: 'Got it',
  pwaOfflineBanner: 'Offline mode — Local data active',
};

export function getTranslations(language: Language): Translations {
  return language === 'en' ? EN : IT;
}
