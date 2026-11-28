import { useCallback, useMemo, useState } from 'react';
import type { Counter, CounterCategory, SortMode } from '../types/cadence';
import {
  filterCounters,
  getOverallCompletion,
  sortCounters,
} from '../utils/counterLogic';
import type { Translations } from '../utils/i18n';
import { CounterCard } from './CounterCard';
import { PrivacyFooter } from './PrivacyFooter';

interface ActiveCountersViewProps {
  counters: Counter[];
  selectedCategory: CounterCategory | 'all';
  onlyIncomplete: boolean;
  sortMode: SortMode;
  selectedCounterId: string | null;
  gestureSwipeEnabled: boolean;
  t: Translations;
  onSelectCategory: (cat: CounterCategory | 'all') => void;
  onToggleIncomplete: () => void;
  onCycleSort: () => void;
  onSelectCounter: (id: string) => void;
  onAdjustCounter: (id: string, delta: number) => void;
  onEditCounter: (counter: Counter) => void;
  onResetCounter: (id: string) => void;
  onDeleteCounter: (id: string) => void;
  onOpenCreate: () => void;
}

const BASE_CATEGORIES: CounterCategory[] = [
  'hydration',
  'reading',
  'fitness',
  'mindfulness',
];

export function ActiveCountersView({
  counters,
  selectedCategory,
  onlyIncomplete,
  sortMode,
  selectedCounterId,
  gestureSwipeEnabled,
  t,
  onSelectCategory,
  onToggleIncomplete,
  onCycleSort,
  onSelectCounter,
  onAdjustCounter,
  onEditCounter,
  onResetCounter,
  onDeleteCounter,
  onOpenCreate,
}: ActiveCountersViewProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const visibleCategories = useMemo<CounterCategory[]>(() => {
    const hasCustomCategory = counters.some((c) => c.category === 'custom');
    return hasCustomCategory ? [...BASE_CATEGORIES, 'custom'] : BASE_CATEGORIES;
  }, [counters]);

  const displayed = useMemo(() => {
    const filtered = filterCounters(counters, selectedCategory, onlyIncomplete);
    return sortCounters(filtered, sortMode);
  }, [counters, selectedCategory, onlyIncomplete, sortMode]);

  const overallCompletion = useMemo(() => getOverallCompletion(counters), [counters]);

  const handleToggleMenu = useCallback((id: string) => {
    setOpenMenuId((prev) => (prev === id ? null : id));
  }, []);

  const handleCloseMenu = useCallback(() => {
    setOpenMenuId(null);
  }, []);

  return (
    <div
      className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28 space-y-4"
      data-purpose="active-counters-list"
      data-testid="active-counters-view"
    >
      {/* Section Title & Global Status */}
      <section className="flex items-center justify-between gap-3 pt-1" data-purpose="header-section">
        <div className="min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
            {t.activeCountersTitle}
          </h1>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5 tracking-wide tabular-nums">
            {t.activeCountLabel(counters.length)} •{' '}
            <span className="text-[#0284c7] dark:text-[#00f2fe] font-semibold">
              {t.completedLabel(overallCompletion)}
            </span>
            {sortMode !== 'manual' && (
              <span className="ml-2 text-slate-400 dark:text-slate-500">
                · {t.sortLabels[sortMode]}
              </span>
            )}
          </p>
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex items-center gap-1.5 bg-white dark:bg-[#09121f] border border-slate-200 dark:border-cyan-950/70 rounded-xl p-1 shadow-xs dark:shadow-none shrink-0">
          <button
            type="button"
            onClick={onToggleIncomplete}
            aria-label={t.filterIncompleteAria}
            aria-pressed={onlyIncomplete}
            title={t.filterIncompleteAria}
            className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg transition cursor-pointer ${
              onlyIncomplete
                ? 'bg-[#0284c7] dark:bg-cyan-950/60 text-white dark:text-[#00f2fe] ring-1 ring-sky-300 dark:ring-[#00f2fe]/50'
                : 'bg-sky-50 dark:bg-cyan-950/30 text-[#0284c7] dark:text-[#00f2fe] hover:bg-sky-100 dark:hover:bg-cyan-900/40'
            }`}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={onCycleSort}
            aria-label={t.sortCountersAria}
            title={`${t.sortCountersAria}: ${t.sortLabels[sortMode]}`}
            className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg transition cursor-pointer ${
              sortMode !== 'manual'
                ? 'bg-sky-50 dark:bg-cyan-950/40 text-[#0284c7] dark:text-[#00f2fe]'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
            }`}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </section>

      {/* Interactive Category Filter Bar */}
      <nav
        aria-label={t.categoryFiltersAria}
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 text-xs font-medium"
        data-purpose="category-pills"
      >
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          aria-pressed={selectedCategory === 'all'}
          className={`shrink-0 min-h-[36px] flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border transition whitespace-nowrap cursor-pointer ${
            selectedCategory === 'all'
              ? 'border-sky-400 dark:border-cyan-400/60 bg-sky-50 dark:bg-cyan-950/40 text-[#0284c7] dark:text-cyan-200 font-semibold shadow-xs dark:shadow-none'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#09101d] text-slate-600 dark:text-slate-400 hover:border-sky-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#0284c7] dark:bg-[#00f2fe] dark:shadow-[0_0_6px_#00f2fe]" />
          <span className="tabular-nums">{t.allCategory(counters.length)}</span>
        </button>

        {visibleCategories.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              aria-pressed={isActive}
              className={`shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full border transition whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-sky-400 dark:border-cyan-400/60 bg-sky-50 dark:bg-cyan-950/40 text-[#0284c7] dark:text-cyan-200 font-semibold shadow-xs dark:shadow-none'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#09101d] text-slate-600 dark:text-slate-400 hover:border-sky-300 dark:hover:border-slate-700 hover:text-[#0284c7] dark:hover:text-slate-200 shadow-xs dark:shadow-none'
              }`}
            >
              {t.categories[cat]}
            </button>
          );
        })}
      </nav>

      {/* Counters Grid */}
      {displayed.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#08101e]/80 p-8 text-center space-y-3">
          <p className="font-sans text-sm text-slate-600 dark:text-slate-400">
            {t.emptyFilterTitle}
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('all');
              if (onlyIncomplete) onToggleIncomplete();
            }}
            className="px-4 py-2 rounded-xl border border-[#0284c7] dark:border-[#00f2fe]/60 bg-sky-50 dark:bg-cyan-950/30 text-[#0284c7] dark:text-[#00f2fe] font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            {t.emptyFilterReset}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {displayed.map((counter) => (
            <CounterCard
              key={counter.id}
              counter={counter}
              t={t}
              isSelected={selectedCounterId === counter.id}
              isMenuOpen={openMenuId === counter.id}
              gestureSwipeEnabled={gestureSwipeEnabled}
              onSelect={onSelectCounter}
              onToggleMenu={handleToggleMenu}
              onCloseMenu={handleCloseMenu}
              onAdjust={onAdjustCounter}
              onEdit={onEditCounter}
              onReset={onResetCounter}
              onDelete={onDeleteCounter}
            />
          ))}
        </div>
      )}

      {/* Privacy Notice */}
      <div className="pt-2">
        <PrivacyFooter t={t} />
      </div>

      {/* Floating Action Button (+ NUOVO) */}
      <div className="fixed bottom-6 inset-x-0 pointer-events-none z-30" data-purpose="fab-container">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex justify-end">
          <button
            type="button"
            onClick={onOpenCreate}
            aria-label={t.newCounterAria}
            className="pointer-events-auto h-12 px-5 rounded-xl bg-[#0284c7] hover:bg-sky-600 dark:bg-[#00f2fe] dark:hover:brightness-110 text-white dark:text-[#030d17] font-mono font-extrabold text-xs tracking-widest flex items-center gap-1.5 border border-sky-300 dark:border-cyan-200 shadow-[0_4px_16px_rgba(2,132,199,0.35)] dark:glow-cyan-btn transition-all active:scale-95 cursor-pointer"
          >
            <svg
              className="w-4 h-4 stroke-[3]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{t.newButton}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
