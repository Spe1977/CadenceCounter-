import { memo } from 'react';
import type { AppView, Language } from '../types/cadence';
import type { Translations } from '../utils/i18n';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  language: Language;
  activeView: AppView;
  t: Translations;
  onLanguageChange: (lang: Language) => void;
  onNavigate: (view: AppView) => void;
}

export const Header = memo(function Header({
  language,
  activeView,
  t,
  onLanguageChange,
  onNavigate,
}: HeaderProps) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 pt-safe bg-white/85 dark:bg-[#060911]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shadow-xs dark:shadow-none transition-colors"
      data-purpose="top-header"
    >
      <div className="min-h-16 py-2 max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label={t.homeAria}
          className="flex items-center gap-3 min-w-0 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] dark:focus-visible:ring-[#00f2fe] rounded-xl pr-1"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-sky-300 dark:border-cyan-400/50 bg-sky-50 dark:bg-[#061524] flex items-center justify-center shadow-[0_0_10px_rgba(2,132,199,0.15)] dark:shadow-[0_0_12px_rgba(0,242,254,0.22)] shrink-0 transition-transform group-active:scale-95">
            <svg
              className="w-5 h-5 text-[#0284c7] dark:text-[#00f2fe]"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <rect height="10" rx="1.5" width="3.2" x="3.2" y="10" />
              <rect height="16" rx="1.5" width="3.2" x="10.4" y="4" />
              <rect height="12" rx="1.5" width="3.2" x="17.6" y="8" />
            </svg>
          </div>
          <div className="flex flex-col truncate">
            <span className="font-display text-[16px] sm:text-[17px] font-extrabold tracking-widest text-slate-900 dark:text-white leading-none uppercase">
              {t.appName}
            </span>
            <span className="font-display text-[11px] font-bold tracking-[0.18em] text-[#0284c7] dark:text-[#00f2fe] uppercase mt-1 leading-none">
              {t.appSub}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <PWAInstallButton t={t} compact />

          <div
            role="group"
            aria-label={t.languageGroupAria}
            className="flex items-center border border-slate-200 dark:border-slate-700/80 rounded-lg bg-slate-100 dark:bg-[#07101b] p-0.5 shadow-xs dark:shadow-none"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('it')}
              aria-pressed={language === 'it'}
              className={`min-h-[36px] min-w-[36px] px-2.5 py-1 text-xs font-mono rounded-md tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                language === 'it'
                  ? 'bg-[#0284c7] dark:bg-[#00f2fe] text-white dark:text-[#030d17] font-bold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 font-semibold hover:text-[#0284c7] dark:hover:text-white'
              }`}
            >
              IT
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              aria-pressed={language === 'en'}
              className={`min-h-[36px] min-w-[36px] px-2.5 py-1 text-xs font-mono rounded-md tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                language === 'en'
                  ? 'bg-[#0284c7] dark:bg-[#00f2fe] text-white dark:text-[#030d17] font-bold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 font-semibold hover:text-[#0284c7] dark:hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate(activeView === 'settings' ? 'home' : 'settings')}
            aria-label={t.settingsAria}
            aria-pressed={activeView === 'settings'}
            className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border transition-all cursor-pointer active:scale-95 ${
              activeView === 'settings'
                ? 'border-[#0284c7] dark:border-[#00f2fe]/70 bg-sky-50 dark:bg-cyan-950/40 text-[#0284c7] dark:text-[#00f2fe] shadow-[0_0_12px_rgba(2,132,199,0.18)] dark:shadow-[0_0_14px_rgba(0,242,254,0.22)]'
                : 'border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-[#07101b] text-slate-700 dark:text-slate-200 hover:text-[#0284c7] dark:hover:text-white hover:border-sky-300 dark:hover:border-cyan-500/40 shadow-xs dark:shadow-none'
            }`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
});
