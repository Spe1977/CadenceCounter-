import { memo } from 'react';

interface ToastProps {
  message: string | null;
  tone?: 'info' | 'error';
}

export const Toast = memo(function Toast({ message, tone = 'info' }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-20 sm:bottom-8 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl font-sans text-sm flex items-center gap-2.5 max-w-[92vw] shadow-xl backdrop-blur-md transition-all select-none border ${
        tone === 'error'
          ? 'bg-rose-950/95 text-rose-100 border-rose-500/60 shadow-[0_0_20px_rgba(255,56,92,0.28)]'
          : 'bg-slate-900 dark:bg-[#1a2234] text-white border-sky-400/50 dark:border-[#00f2fe]/60 shadow-[0_0_20px_rgba(0,242,254,0.2)]'
      }`}
    >
      <span
        className={`inline-block w-2 h-2 rounded-full shrink-0 ${
          tone === 'error' ? 'bg-rose-400' : 'bg-sky-400 dark:bg-[#00f2fe]'
        }`}
      />
      <span className="truncate">{message}</span>
    </div>
  );
});
