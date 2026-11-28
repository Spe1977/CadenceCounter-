import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { Translations } from '../utils/i18n';

interface OfflineIndicatorProps {
  t: Translations;
}

export function OfflineIndicator({ t }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-16 z-30 w-full border-b border-amber-400/40 dark:border-amber-500/35 bg-amber-50/95 dark:bg-amber-950/90 px-4 py-1.5 flex items-center justify-center gap-2 text-xs font-mono font-semibold text-amber-900 dark:text-amber-200 backdrop-blur-md"
    >
      <span className="h-2 w-2 rounded-full bg-amber-500 dark:bg-amber-400 animate-pulse shrink-0" />
      <span>{t.pwaOfflineBanner}</span>
    </div>
  );
}
