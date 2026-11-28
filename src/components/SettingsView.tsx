import { useEffect, useRef, useState } from 'react';
import type { AppSettings, ThemeMode } from '../types/cadence';
import { MIN_BACKUP_PASSWORD_LENGTH } from '../utils/counterLogic';
import type { Translations } from '../utils/i18n';
import { PrivacyFooter } from './PrivacyFooter';

interface SettingsViewProps {
  settings: AppSettings;
  t: Translations;
  onBack: () => void;
  onThemeChange: (theme: ThemeMode) => void;
  onToggleSetting: (key: 'volumeKeys' | 'gestureSwipe' | 'hapticFeedback') => void;
  onExportBackup: (password: string) => Promise<void>;
  onInspectBackupFile: (file: File) => Promise<{ content: string; fileName: string } | null>;
  onDecryptAndRestoreBackup: (
    content: string,
    password: string,
  ) => Promise<'ok' | 'wrong-password' | 'error'>;
  onResetAllCounters: () => void;
  onDeleteEverything: () => void;
}

interface ConfirmState {
  title: string;
  desc: string;
  actionLabel: string;
  destructive: boolean;
  onConfirm: () => void;
}

type BackupPasswordModalState =
  | { mode: 'export' }
  | { mode: 'import'; content: string; fileName: string };

export function SettingsView({
  settings,
  t,
  onBack,
  onThemeChange,
  onToggleSetting,
  onExportBackup,
  onInspectBackupFile,
  onDecryptAndRestoreBackup,
  onResetAllCounters,
  onDeleteEverything,
}: SettingsViewProps) {
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [backupModal, setBackupModal] = useState<BackupPasswordModalState | null>(null);
  const [backupPassword, setBackupPassword] = useState('');
  const [backupConfirmPassword, setBackupConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [isBackupWorking, setIsBackupWorking] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const closeBackupModal = () => {
    if (isBackupWorking) return;
    setBackupModal(null);
    setBackupPassword('');
    setBackupConfirmPassword('');
    setShowPassword(false);
    setBackupError(null);
  };

  const openExportModal = () => {
    setBackupPassword('');
    setBackupConfirmPassword('');
    setShowPassword(false);
    setBackupError(null);
    setBackupModal({ mode: 'export' });
  };

  useEffect(() => {
    if (!confirmState) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setConfirmState(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [confirmState]);

  useEffect(() => {
    if (!backupModal) return;
    const timer = window.setTimeout(() => {
      passwordInputRef.current?.focus();
    }, 40);
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isBackupWorking) {
        setBackupModal(null);
        setBackupPassword('');
        setBackupConfirmPassword('');
        setShowPassword(false);
        setBackupError(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [backupModal, isBackupWorking]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const inspected = await onInspectBackupFile(file);
    if (inspected) {
      setBackupPassword('');
      setBackupConfirmPassword('');
      setShowPassword(false);
      setBackupError(null);
      setBackupModal({
        mode: 'import',
        content: inspected.content,
        fileName: inspected.fileName,
      });
    }
  };

  const handleBackupPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backupModal || isBackupWorking) return;

    if (!backupPassword) {
      setBackupError(t.backupPasswordRequired);
      return;
    }

    if (backupModal.mode === 'export') {
      if (backupPassword.length < MIN_BACKUP_PASSWORD_LENGTH) {
        setBackupError(t.backupPasswordTooShort);
        return;
      }
      if (backupPassword !== backupConfirmPassword) {
        setBackupError(t.backupPasswordMismatch);
        return;
      }

      setIsBackupWorking(true);
      setBackupError(null);
      try {
        await onExportBackup(backupPassword);
        setBackupModal(null);
        setBackupPassword('');
        setBackupConfirmPassword('');
        setShowPassword(false);
      } catch {
        setBackupError(t.toastBackupError);
      } finally {
        setIsBackupWorking(false);
      }
      return;
    }

    setIsBackupWorking(true);
    setBackupError(null);
    try {
      const outcome = await onDecryptAndRestoreBackup(backupModal.content, backupPassword);
      if (outcome === 'wrong-password') {
        setBackupError(t.backupWrongPassword);
        return;
      }
      setBackupModal(null);
      setBackupPassword('');
      setBackupConfirmPassword('');
      setShowPassword(false);
    } catch {
      setBackupError(t.toastBackupError);
    } finally {
      setIsBackupWorking(false);
    }
  };

  return (
    <div
      className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-5 pb-16 flex flex-col gap-6 select-none"
      data-testid="settings-view"
    >
      {/* Sub-header with Back button */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={t.backAria}
            className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-200 dark:border-[#22313a] bg-white dark:bg-[#111724] text-slate-700 dark:text-[#00f0ff] hover:border-sky-300 dark:hover:border-[#00f0ff]/50 hover:text-[#0284c7] hover:bg-sky-50/50 dark:hover:bg-[#00f0ff]/10 shadow-xs dark:shadow-none active:scale-95 transition-all cursor-pointer"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <h1 className="font-display font-bold text-xl tracking-tight text-slate-900 dark:text-white uppercase">
            {t.settingsTitle}
          </h1>
        </div>
      </div>

      {/* SEZIONE 1: ASPETTO */}
      <section className="flex flex-col gap-2.5">
        <div className="px-1">
          <h2 className="font-mono text-xs tracking-widest text-[#0284c7] dark:text-[#00f0ff] uppercase font-bold">
            {t.sectionAppearance}
          </h2>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111724]/92 border border-slate-200 dark:border-[#22313a] p-5 flex flex-col gap-4 shadow-sm dark:shadow-none">
          <div>
            <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t.themeTitle}
            </p>
            <p className="font-sans text-sm text-slate-500 dark:text-[#8ca3af] mt-0.5">
              {t.themeDesc}
            </p>
          </div>

          <div
            role="group"
            aria-label={t.themeTitle}
            className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 dark:bg-[#060911] border border-slate-200 dark:border-[#22313a] rounded-xl"
          >
            <button
              type="button"
              onClick={() => onThemeChange('dark')}
              aria-pressed={settings.theme === 'dark'}
              className={`min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-sans text-sm transition-all cursor-pointer whitespace-nowrap ${
                settings.theme === 'dark'
                  ? 'bg-[#00f0ff]/15 border border-[#00f0ff]/70 text-[#00f0ff] font-semibold shadow-[0_0_12px_rgba(0,240,255,0.16)]'
                  : 'text-slate-600 hover:text-slate-900 font-medium border border-transparent'
              }`}
            >
              <svg
                className="w-4.5 h-4.5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{t.themeDark}</span>
            </button>

            <button
              type="button"
              onClick={() => onThemeChange('light')}
              aria-pressed={settings.theme === 'light'}
              className={`min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-sans text-sm transition-all cursor-pointer whitespace-nowrap ${
                settings.theme === 'light'
                  ? 'bg-[#0284c7] text-white font-bold shadow-xs border border-sky-400'
                  : 'text-[#8ca3af] hover:text-white font-medium border border-transparent'
              }`}
            >
              <svg
                className="w-4.5 h-4.5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="5" />
                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" strokeLinecap="round" />
              </svg>
              <span>{t.themeLight}</span>
            </button>
          </div>
        </div>
      </section>

      {/* SEZIONE 2: CONTROLLI & INTERAZIONE */}
      <section className="flex flex-col gap-2.5">
        <div className="px-1">
          <h2 className="font-mono text-xs tracking-widest text-[#0284c7] dark:text-[#00f0ff] uppercase font-bold">
            {t.sectionControls}
          </h2>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111724]/92 border border-slate-200 dark:border-[#22313a] divide-y divide-slate-100 dark:divide-[#22313a]/70 overflow-hidden shadow-sm dark:shadow-none">
          <ControlToggleRow
            title={t.volumeTitle}
            description={t.volumeDesc}
            checked={settings.volumeKeys}
            onToggle={() => onToggleSetting('volumeKeys')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            }
          />
          <ControlToggleRow
            title={t.swipeTitle}
            description={t.swipeDesc}
            checked={settings.gestureSwipe}
            onToggle={() => onToggleSetting('gestureSwipe')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 8l4 4-4 4M6 8l-4 4 4 4M2 12h20" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            }
          />
          <ControlToggleRow
            title={t.hapticsTitle}
            description={t.hapticsDesc}
            checked={settings.hapticFeedback}
            onToggle={() => onToggleSetting('hapticFeedback')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="7" y="4" width="10" height="16" rx="2" />
                <path d="M3 8v8M21 8v8" strokeLinecap="round" />
              </svg>
            }
          />
        </div>
      </section>

      {/* SEZIONE 3: BACKUP & SICUREZZA */}
      <section className="flex flex-col gap-2.5">
        <div className="px-1">
          <h2 className="font-mono text-xs tracking-widest text-[#0284c7] dark:text-[#00f0ff] uppercase font-bold">
            {t.sectionBackup}
          </h2>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111724]/92 border border-slate-200 dark:border-[#22313a] p-5 flex flex-col gap-4 shadow-sm dark:shadow-none">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl border border-sky-200 dark:border-[#00f0ff]/30 bg-sky-50 dark:bg-[#00f0ff]/10 flex items-center justify-center text-[#0284c7] dark:text-[#00f0ff] shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {t.backupTitle}
              </p>
              <p className="font-sans text-sm text-slate-500 dark:text-[#8ca3af] mt-0.5 leading-relaxed">
                {t.backupDesc}
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".cadence,.json,application/json"
            onChange={handleFileChange}
            className="hidden"
            aria-label={t.restoreBackup}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={openExportModal}
              className="min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0284c7] hover:bg-sky-600 dark:bg-[#00f0ff] dark:hover:bg-[#7df4ff] text-white dark:text-[#030d17] font-sans text-sm font-semibold active:scale-[0.98] transition-all shadow-[0_4px_14px_rgba(2,132,199,0.25)] dark:shadow-[0_0_16px_rgba(0,240,255,0.24)] cursor-pointer"
            >
              <svg className="w-4.5 h-4.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{t.exportBackup}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-50 dark:bg-[#1f2637] border border-slate-200 dark:border-[#22313a] text-slate-700 dark:text-[#dee5f2] font-sans text-sm font-medium hover:bg-slate-100 dark:hover:border-[#00f0ff]/50 hover:border-slate-300 dark:hover:text-[#00f0ff] active:scale-[0.98] transition-all cursor-pointer"
            >
              <svg className="w-4.5 h-4.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{t.restoreBackup}</span>
            </button>
          </div>
        </div>
      </section>

      {/* SEZIONE 4: ZONA PERICOLO */}
      <section className="flex flex-col gap-2.5">
        <div className="px-1">
          <h2 className="font-mono text-xs tracking-widest text-rose-600 dark:text-[#ff385c] uppercase font-bold">
            {t.sectionDanger}
          </h2>
        </div>

        <div className="rounded-2xl border border-rose-200 dark:border-[#ff385c]/40 bg-white dark:bg-[#140a0e]/92 p-5 flex flex-col gap-5 shadow-sm dark:shadow-none">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-50 dark:bg-[#ff385c]/10 border border-rose-200/80 dark:border-[#ff385c]/25 text-rose-700 dark:text-[#ff385c]">
            <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="font-sans text-xs sm:text-sm leading-snug font-medium">
              {t.dangerWarning}
            </p>
          </div>

          {/* Action 1: Reset all counters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-rose-100 dark:border-[#ff385c]/20">
            <div>
              <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {t.resetAllTitle}
              </p>
              <p className="font-sans text-xs sm:text-sm text-slate-500 dark:text-[#8ca3af] mt-0.5">
                {t.resetAllDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setConfirmState({
                  title: t.confirmResetAllTitle,
                  desc: t.confirmResetAllDesc,
                  actionLabel: t.confirmResetAllAction,
                  destructive: false,
                  onConfirm: onResetAllCounters,
                })
              }
              className="self-start sm:self-auto shrink-0 min-h-[42px] py-2 px-4 rounded-xl bg-slate-100 dark:bg-[#1f2637] border border-slate-200 dark:border-[#22313a] hover:bg-slate-200 dark:hover:border-[#ff385c]/60 text-slate-800 dark:text-white font-sans text-sm font-medium active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              {t.resetAllBtn}
            </button>
          </div>

          {/* Action 2: Delete everything */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-display text-base font-semibold text-rose-600 dark:text-[#ff385c]">
                {t.deleteAllTitle}
              </p>
              <p className="font-sans text-xs sm:text-sm text-slate-500 dark:text-[#8ca3af] mt-0.5">
                {t.deleteAllDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setConfirmState({
                  title: t.confirmDeleteAllTitle,
                  desc: t.confirmDeleteAllDesc,
                  actionLabel: t.confirmDeleteAllAction,
                  destructive: true,
                  onConfirm: onDeleteEverything,
                })
              }
              className="self-start sm:self-auto shrink-0 min-h-[42px] flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 dark:bg-[#ff385c] dark:hover:bg-[#e0264a] text-white font-sans text-sm font-semibold neon-glow-red active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{t.deleteAllBtn}</span>
            </button>
          </div>
        </div>
      </section>

      <PrivacyFooter t={t} />

      {/* Confirmation Modal Dialog */}
      {confirmState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          onClick={() => setConfirmState(null)}
          className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#111724] border border-slate-200 dark:border-[#22313a] rounded-t-2xl sm:rounded-2xl p-6 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#22313a]/70 pb-3">
              <div className="flex items-center gap-2.5 text-slate-900 dark:text-white font-display text-base font-semibold">
                <svg
                  className="w-5 h-5 text-[#0284c7] dark:text-[#00f0ff]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span id="confirm-modal-title">{confirmState.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                aria-label={t.sheetCloseAria}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            <p className="font-sans text-sm text-slate-600 dark:text-[#8ca3af] leading-relaxed">
              {confirmState.desc}
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#1f2637] border border-slate-200 dark:border-[#22313a] text-slate-700 dark:text-white font-sans text-sm font-medium hover:bg-slate-200 dark:hover:bg-[#283042] active:scale-95 transition-all cursor-pointer"
              >
                {t.confirmCancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = confirmState.onConfirm;
                  setConfirmState(null);
                  fn();
                }}
                className={`min-h-[42px] px-4 py-2 rounded-xl font-sans text-sm font-semibold active:scale-95 transition-all cursor-pointer ${
                  confirmState.destructive
                    ? 'bg-rose-600 dark:bg-[#ff385c] text-white neon-glow-red hover:bg-rose-700 dark:hover:bg-[#e0264a]'
                    : 'bg-[#0284c7] dark:bg-[#00f0ff] text-white dark:text-[#030d17] shadow-xs dark:shadow-[0_0_12px_rgba(0,240,255,0.3)]'
                }`}
              >
                {confirmState.actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Backup Encryption / Decryption Password Modal */}
      {backupModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="backup-password-modal-title"
          onClick={closeBackupModal}
          className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleBackupPasswordSubmit}
            onClick={(e) => e.stopPropagation()}
            noValidate
            className="w-full max-w-md bg-white dark:bg-[#111724] border border-slate-200 dark:border-[#22313a] rounded-t-2xl sm:rounded-2xl p-6 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#22313a]/70 pb-3">
              <div className="flex items-center gap-2.5 text-slate-900 dark:text-white font-display text-base font-semibold">
                <svg
                  className="w-5 h-5 text-[#0284c7] dark:text-[#00f0ff] shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 018 0v4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span id="backup-password-modal-title">
                  {backupModal.mode === 'export'
                    ? t.backupExportModalTitle
                    : t.backupImportModalTitle}
                </span>
              </div>
              <button
                type="button"
                onClick={closeBackupModal}
                disabled={isBackupWorking}
                aria-label={t.sheetCloseAria}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            <p className="font-sans text-sm text-slate-600 dark:text-[#8ca3af] leading-relaxed">
              {backupModal.mode === 'export'
                ? t.backupExportModalDesc
                : t.backupImportModalDesc(backupModal.fileName)}
            </p>

            <div className="flex flex-col gap-3">
              <div>
                <label
                  htmlFor="backupPasswordInput"
                  className="block font-mono text-[10px] text-slate-600 dark:text-[#00dbe9] font-bold uppercase tracking-wider mb-1.5"
                >
                  {t.backupPasswordLabel}
                </label>
                <div className="relative flex items-center">
                  <input
                    ref={passwordInputRef}
                    id="backupPasswordInput"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={backupModal.mode === 'export' ? 'new-password' : 'current-password'}
                    value={backupPassword}
                    disabled={isBackupWorking}
                    onChange={(e) => {
                      setBackupPassword(e.target.value);
                      if (backupError) setBackupError(null);
                    }}
                    placeholder={t.backupPasswordPlaceholder}
                    className="w-full min-h-[46px] py-2.5 pl-3.5 pr-11 rounded-xl bg-slate-50 dark:bg-[#171d2b] border border-slate-300 dark:border-slate-700/70 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:border-[#0284c7] dark:focus:border-[#00f0ff] focus:ring-1 focus:ring-[#0284c7] dark:focus:ring-[#00f0ff]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.backupHidePasswordAria : t.backupShowPasswordAria}
                    className="absolute right-1.5 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" strokeLinecap="round" strokeLinejoin="round" />
                        <line x1="1" y1="1" x2="23" y2="23" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : (
                      <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {backupModal.mode === 'export' && (
                <div>
                  <label
                    htmlFor="backupConfirmPasswordInput"
                    className="block font-mono text-[10px] text-slate-600 dark:text-[#00dbe9] font-bold uppercase tracking-wider mb-1.5"
                  >
                    {t.backupConfirmPasswordLabel}
                  </label>
                  <input
                    id="backupConfirmPasswordInput"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={backupConfirmPassword}
                    disabled={isBackupWorking}
                    onChange={(e) => {
                      setBackupConfirmPassword(e.target.value);
                      if (backupError) setBackupError(null);
                    }}
                    placeholder={t.backupConfirmPasswordPlaceholder}
                    className="w-full min-h-[46px] py-2.5 px-3.5 rounded-xl bg-slate-50 dark:bg-[#171d2b] border border-slate-300 dark:border-slate-700/70 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:border-[#0284c7] dark:focus:border-[#00f0ff] focus:ring-1 focus:ring-[#0284c7] dark:focus:ring-[#00f0ff]"
                  />
                </div>
              )}
            </div>

            {backupError && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 text-xs font-medium"
              >
                {backupError}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={closeBackupModal}
                disabled={isBackupWorking}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#1f2637] border border-slate-200 dark:border-[#22313a] text-slate-700 dark:text-white font-sans text-sm font-medium hover:bg-slate-200 dark:hover:bg-[#283042] active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                {t.confirmCancel}
              </button>
              <button
                type="submit"
                disabled={isBackupWorking}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0284c7] hover:bg-sky-600 dark:bg-[#00f0ff] dark:hover:bg-[#7df4ff] text-white dark:text-[#030d17] font-sans text-sm font-semibold shadow-xs dark:shadow-[0_0_12px_rgba(0,240,255,0.3)] active:scale-95 transition-all cursor-pointer disabled:opacity-60"
              >
                {isBackupWorking
                  ? t.backupWorking
                  : backupModal.mode === 'export'
                    ? t.backupExportSubmit
                    : t.backupImportSubmit}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

interface ControlToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  icon: React.ReactNode;
  onToggle: () => void;
}

function ControlToggleRow({
  title,
  description,
  checked,
  icon,
  onToggle,
}: ControlToggleRowProps) {
  return (
    <div className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-[#171d2b]/50 transition-colors">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="w-10 h-10 rounded-xl border border-sky-200 dark:border-[#00f0ff]/30 bg-sky-50 dark:bg-[#00f0ff]/10 flex items-center justify-center text-[#0284c7] dark:text-[#00f0ff] shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {title}
          </p>
          <p className="font-sans text-xs sm:text-sm text-slate-500 dark:text-[#8ca3af] mt-0.5 leading-snug">
            {description}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onToggle}
        className={`w-12 h-6 rounded-full p-0.5 flex items-center transition-all duration-200 cursor-pointer shrink-0 border ${
          checked
            ? 'justify-end bg-[#0284c7] dark:bg-[#00f0ff]/20 border-sky-400 dark:border-[#00f0ff] shadow-[0_0_8px_rgba(2,132,199,0.35)] dark:shadow-[0_0_10px_rgba(0,240,255,0.25)]'
            : 'justify-start bg-slate-200 dark:bg-[#1f2637] border-slate-300 dark:border-[#415159]'
        }`}
      >
        <span
          className={`w-4 h-4 rounded-full transition-all ${
            checked
              ? 'bg-white dark:bg-[#00f0ff] shadow-xs dark:shadow-[0_0_6px_#00f0ff]'
              : 'bg-white dark:bg-[#8ca3af]'
          }`}
        />
      </button>
    </div>
  );
}
