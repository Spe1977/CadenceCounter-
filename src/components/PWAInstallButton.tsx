import { useEffect, useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Translations } from '../utils/i18n';

interface PWAInstallButtonProps {
  t: Translations;
  compact?: boolean;
}

export function PWAInstallButton({ t, compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowIOSGuide(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  const labelClass = compact ? 'hidden sm:inline' : 'inline';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        aria-label={t.pwaInstallAria}
        className="min-h-[40px] min-w-[40px] px-2.5 sm:px-3 py-1.5 flex items-center justify-center gap-1.5 rounded-xl border border-[#0284c7]/40 dark:border-[#00f2fe]/50 bg-sky-50 dark:bg-cyan-950/40 text-[#0284c7] dark:text-[#00f2fe] hover:bg-sky-100 dark:hover:bg-cyan-950/70 font-mono text-xs font-bold uppercase tracking-wider active:scale-95 transition-all cursor-pointer shrink-0"
      >
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
          />
        </svg>
        <span className={labelClass}>{t.pwaInstallBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label={t.pwaInstallIosAria}
          className="min-h-[40px] min-w-[40px] px-2.5 sm:px-3 py-1.5 flex items-center justify-center gap-1.5 rounded-xl border border-[#0284c7]/40 dark:border-[#00f2fe]/50 bg-sky-50 dark:bg-cyan-950/40 text-[#0284c7] dark:text-[#00f2fe] hover:bg-sky-100 dark:hover:bg-cyan-950/70 font-mono text-xs font-bold uppercase tracking-wider active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <svg
            className="w-4 h-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          <span className={labelClass}>{t.pwaInstallBtn}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-ios-guide-title"
            onClick={() => setShowIOSGuide(false)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 dark:bg-black/80 backdrop-blur-sm p-0 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-t-2xl sm:rounded-2xl bg-white dark:bg-[#111724] border border-slate-200 dark:border-[#22313a] p-6 shadow-2xl flex flex-col gap-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#22313a]/70 pb-3">
                <h3
                  id="pwa-ios-guide-title"
                  className="font-display text-base font-semibold text-slate-900 dark:text-white"
                >
                  {t.pwaIosGuideTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.pwaIosClose}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
              <ol className="flex flex-col gap-2.5 text-sm text-slate-600 dark:text-[#8ca3af] list-decimal list-inside leading-relaxed">
                <li>{t.pwaIosStep1}</li>
                <li>{t.pwaIosStep2}</li>
                <li>{t.pwaIosStep3}</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[42px] w-full rounded-xl bg-[#0284c7] dark:bg-[#00f0ff] text-white dark:text-[#030d17] font-sans text-sm font-semibold active:scale-95 transition-all cursor-pointer"
              >
                {t.pwaIosClose}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
