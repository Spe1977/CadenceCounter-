import { memo } from 'react';
import type { Translations } from '../utils/i18n';

interface PrivacyFooterProps {
  t: Translations;
  compact?: boolean;
}

export const PrivacyFooter = memo(function PrivacyFooter({
  t,
  compact = false,
}: PrivacyFooterProps) {
  return (
    <footer
      className={`rounded-2xl border border-slate-200 dark:border-cyan-900/40 bg-white/80 dark:bg-[#06101d]/75 backdrop-blur-sm text-center space-y-1 shadow-xs dark:shadow-none ${
        compact ? 'px-3 py-2.5 max-w-xs mx-auto' : 'p-3.5 mt-2'
      }`}
      data-purpose="privacy-notice"
    >
      <div className="flex items-center justify-center gap-1.5 text-[#0284c7] dark:text-[#00f2fe]">
        <svg
          className="w-3.5 h-3.5 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <rect height="11" rx="2" ry="2" width="18" x="3" y="11" />
          <path d="M7 11V7a5 5 0 0110 0v4" />
        </svg>
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-800 dark:text-cyan-300">
          {t.privacyTitle}
        </span>
      </div>
      <p className="text-[11px] text-slate-600 dark:text-slate-400 font-sans leading-relaxed px-2">
        {t.privacyBody}
      </p>
    </footer>
  );
});
