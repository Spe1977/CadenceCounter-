import { memo, useEffect, useRef, useState } from 'react';
import type { Counter } from '../types/cadence';
import { COUNTER_COLOR_THEMES, resolveCounterColor } from '../utils/counterColors';
import {
  formatCounterDigits,
  formatGoalDigits,
  getCounterProgress,
  getDisplaySubtitle,
} from '../utils/counterLogic';
import type { Translations } from '../utils/i18n';

interface CounterCardProps {
  counter: Counter;
  t: Translations;
  isSelected: boolean;
  isMenuOpen: boolean;
  gestureSwipeEnabled: boolean;
  onSelect: (id: string) => void;
  onToggleMenu: (id: string) => void;
  onCloseMenu: () => void;
  onAdjust: (id: string, delta: number) => void;
  onEdit: (counter: Counter) => void;
  onReset: (id: string) => void;
  onDelete: (id: string) => void;
}

export const CounterCard = memo(function CounterCard({
  counter,
  t,
  isSelected,
  isMenuOpen,
  gestureSwipeEnabled,
  onSelect,
  onToggleMenu,
  onCloseMenu,
  onAdjust,
  onEdit,
  onReset,
  onDelete,
}: CounterCardProps) {
  const activeColor = resolveCounterColor(counter);
  const theme = COUNTER_COLOR_THEMES[activeColor];
  const progress = getCounterProgress(counter);
  const showGoalInline =
    counter.goal !== null && counter.category === 'hydration' && counter.goal < 100;
  const digits = formatCounterDigits(counter.value, counter.goal, showGoalInline);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const swipeTimerRef = useRef<number | null>(null);
  const suppressNextClickRef = useRef(false);
  const [swipeFeedback, setSwipeFeedback] = useState<'plus' | 'minus' | null>(null);

  useEffect(() => {
    return () => {
      if (swipeTimerRef.current !== null) {
        window.clearTimeout(swipeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        onCloseMenu();
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMenu();
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isMenuOpen, onCloseMenu]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!gestureSwipeEnabled || isMenuOpen) return;
    if ((e.target as HTMLElement).closest('button')) return;
    // Exclude 24px left/right edge-back system navigation zones
    const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 0;
    if (e.clientX < 24 || (viewportWidth > 0 && e.clientX > viewportWidth - 24)) {
      swipeStartRef.current = null;
      return;
    }
    swipeStartRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (!gestureSwipeEnabled || !swipeStartRef.current) return;
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (start.pointerId !== e.pointerId) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    // Require clear horizontal dominance so vertical scroll never misfires a swipe
    if (Math.abs(dx) < 64 || Math.abs(dy) >= 40 || Math.abs(dx) < Math.abs(dy) * 1.8) {
      return;
    }

    suppressNextClickRef.current = true;
    if (dx > 0) {
      onAdjust(counter.id, counter.step);
      setSwipeFeedback('plus');
    } else {
      onAdjust(counter.id, -counter.step);
      setSwipeFeedback('minus');
    }
    if (swipeTimerRef.current !== null) {
      window.clearTimeout(swipeTimerRef.current);
    }
    swipeTimerRef.current = window.setTimeout(() => {
      setSwipeFeedback(null);
      swipeTimerRef.current = null;
    }, 260);
  };

  const handlePointerCancel = () => {
    swipeStartRef.current = null;
  };

  const handleCardClick = () => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    onSelect(counter.id);
  };

  const primaryActionText =
    counter.actionLabel ||
    `+${counter.step}${counter.unit ? ` ${counter.unit.toUpperCase()}` : ''}`;
  const displaySubtitle = getDisplaySubtitle(counter.subtitle);

  return (
    <article
      onClick={handleCardClick}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      data-purpose="counter-card"
      data-testid={`counter-card-${counter.id}`}
      data-color={activeColor}
      className={`rounded-2xl border bg-white dark:bg-[#08101e]/92 px-3.5 py-2.5 space-y-2.5 relative backdrop-blur-sm transition-[transform,box-shadow,border-color] duration-200 ${
        theme.cardBorder
      } ${isMenuOpen ? 'z-30' : 'z-10'} ${
        isSelected ? theme.selectedRing : ''
      } ${
        swipeFeedback === 'plus'
          ? 'translate-x-1'
          : swipeFeedback === 'minus'
            ? '-translate-x-1'
            : ''
      }`}
    >
      {/* Unified Header Row: Title/Subtitle (Left) + Category-above-Value & Menu (Right) */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 flex flex-col justify-center self-stretch">
          <h2 className="font-display text-[15px] font-semibold text-slate-900 dark:text-white leading-snug truncate">
            {counter.name}
          </h2>
          {displaySubtitle ? (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono leading-tight truncate">
              {displaySubtitle}
            </p>
          ) : null}
        </div>

        <div className="flex items-start gap-1 shrink-0">
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1 leading-none mb-1">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${theme.dot}`} />
              <span
                className={`text-[9px] font-mono font-bold tracking-widest uppercase leading-none ${theme.label}`}
              >
                {t.categories[counter.category]}
              </span>
            </div>

            <div className="font-mono text-right flex items-baseline tabular-nums leading-none">
              <span
                className={`text-[26px] font-extrabold tracking-tight leading-none ${theme.digits}`}
                data-testid={`counter-value-${counter.id}`}
              >
                {digits}
              </span>
              {counter.goal !== null ? (
                <span
                  className="text-slate-400 dark:text-slate-500 text-xs font-semibold ml-1 whitespace-nowrap"
                  data-testid={`counter-goal-${counter.id}`}
                >
                  / {formatGoalDigits(counter.goal)}
                </span>
              ) : null}
              {counter.unit ? (
                <span className="text-slate-500 dark:text-slate-400 text-[10px] font-medium ml-1 whitespace-nowrap">
                  {counter.unit}
                </span>
              ) : null}
            </div>
          </div>

          <div className="relative" ref={menuContainerRef}>
            <button
              type="button"
              aria-label={t.counterOptionsAria(counter.name)}
              aria-expanded={isMenuOpen}
              aria-haspopup="menu"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMenu(counter.id);
              }}
              className={`w-8 h-8 -mr-1.5 -mt-0.5 flex items-center justify-center rounded-lg transition cursor-pointer ${
                isMenuOpen
                  ? 'text-[#0284c7] dark:text-[#00f2fe] bg-sky-50 dark:bg-cyan-950/50 border border-sky-300 dark:border-cyan-500/40'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="5" r="1.75" />
                <circle cx="12" cy="12" r="1.75" />
                <circle cx="12" cy="19" r="1.75" />
              </svg>
            </button>

            {isMenuOpen && (
              <div
                role="menu"
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-full mt-1.5 w-60 rounded-xl bg-white dark:bg-[#09121f]/95 border border-slate-200 dark:border-cyan-400/50 shadow-2xl backdrop-blur-md z-40 py-2 overflow-hidden"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onCloseMenu();
                    onEdit(counter);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-mono font-medium text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-cyan-950/40 hover:text-[#0284c7] dark:hover:text-[#00f2fe] transition text-left cursor-pointer"
                >
                  <svg
                    className="w-4 h-4 shrink-0 text-[#0284c7] dark:text-cyan-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="tracking-wide">{t.menuEdit}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onCloseMenu();
                    onReset(counter.id);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-mono font-medium text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-cyan-950/40 hover:text-[#0284c7] dark:hover:text-[#00f2fe] transition text-left cursor-pointer"
                >
                  <svg
                    className="w-4 h-4 shrink-0 text-[#0284c7] dark:text-cyan-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="tracking-wide">{t.menuReset}</span>
                </button>

                <div className="my-1.5 border-t border-slate-100 dark:border-slate-800/80" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onCloseMenu();
                    onDelete(counter.id);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-mono font-medium text-rose-600 dark:text-red-400 hover:bg-rose-50 dark:hover:bg-red-950/35 transition text-left cursor-pointer"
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
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="tracking-wide">{t.menuDelete}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Slim Progress Bar (GPU-composited scaleX) */}
      <div
        className="w-full h-1 bg-slate-100 dark:bg-slate-800/85 rounded-full overflow-hidden border border-slate-200/60 dark:border-transparent"
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${counter.name} ${Math.round(progress)}%`}
      >
        <div
          className={`w-full h-full rounded-full origin-left transition-transform duration-300 will-change-transform ${theme.bar}`}
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>

      {/* Compact Tactile Action Buttons */}
      {counter.multiStep ? (
        <div className="grid grid-cols-4 gap-1.5 font-mono text-xs">
          <button
            type="button"
            aria-label={t.decreaseAria(counter.name)}
            onClick={(e) => {
              e.stopPropagation();
              onAdjust(counter.id, -1);
            }}
            className="h-[38px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0c1626] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#132239] transition active:scale-95 cursor-pointer"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M20 12H4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {[1, 5, 10].map((delta) => {
            const isHighlighted = delta === counter.step;
            return (
              <button
                key={delta}
                type="button"
                aria-label={t.increaseByAria(counter.name, delta)}
                onClick={(e) => {
                  e.stopPropagation();
                  onAdjust(counter.id, delta);
                }}
                className={`h-[38px] flex items-center justify-center rounded-lg font-bold transition active:scale-95 cursor-pointer tabular-nums ${
                  isHighlighted
                    ? theme.multiHighlight
                    : 'border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0c1626] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#132239]'
                }`}
              >
                +{delta}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={t.decreaseAria(counter.name)}
            onClick={(e) => {
              e.stopPropagation();
              onAdjust(counter.id, -counter.step);
            }}
            className="w-11 h-[38px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0c1626] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#132239] transition shadow-xs dark:shadow-none active:scale-95 shrink-0 cursor-pointer"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M20 12H4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <button
            type="button"
            aria-label={t.increaseByAria(counter.name, counter.step)}
            onClick={(e) => {
              e.stopPropagation();
              onAdjust(counter.id, counter.step);
            }}
            className={`flex-1 h-[38px] px-3 flex items-center justify-center gap-1.5 rounded-lg text-[11px] font-mono font-bold tracking-wider transition active:scale-[0.98] whitespace-nowrap truncate cursor-pointer ${theme.primaryBtn}`}
          >
            {counter.category === 'fitness' ? (
              <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            ) : counter.category === 'mindfulness' ? (
              <svg
                className="w-3.5 h-3.5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <polyline points="12 7 12 12 15 15" />
              </svg>
            ) : null}
            <span>{primaryActionText}</span>
          </button>
        </div>
      )}
    </article>
  );
});
