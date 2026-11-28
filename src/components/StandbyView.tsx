import { useState } from 'react';
import type { CounterDraft } from '../types/cadence';
import type { Translations } from '../utils/i18n';
import { PrivacyFooter } from './PrivacyFooter';

interface StandbyViewProps {
  t: Translations;
  onHaptic: () => void;
  onOpenCreate: (preset?: Partial<CounterDraft>) => void;
}

export function StandbyView({ t, onHaptic, onOpenCreate }: StandbyViewProps) {
  const [isStruck, setIsStruck] = useState(true);
  const [tapCount, setTapCount] = useState(0);

  const handleTallyTap = () => {
    setIsStruck((prev) => !prev);
    setTapCount((prev) => prev + 1);
    onHaptic();
  };

  return (
    <div
      className="relative flex flex-col items-center text-center min-h-[calc(100vh-4rem)] px-4 sm:px-6 pt-6 pb-6 select-none overflow-hidden"
      data-testid="standby-view"
    >
      {/* Atmospheric Cyber Radial Glows */}
      <div
        className="absolute top-10 left-1/2 -translate-x-1/2 w-80 h-80 bg-sky-200/45 dark:bg-[#00f2fe]/10 rounded-full blur-[110px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute top-52 right-1/4 w-64 h-64 bg-cyan-100/60 dark:bg-indigo-700/20 rounded-full blur-[90px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 my-auto flex flex-col items-center w-full max-w-sm">
        {/* Outer Radar / Circular Housing */}
        <div className="relative w-56 h-56 mb-7 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-sky-300/60 dark:border-[#00f2fe]/25 bg-white/75 dark:bg-[#090e19]/65 backdrop-blur-sm shadow-sm dark:shadow-none" />
          <div className="absolute inset-2.5 rounded-full border border-dashed border-slate-300 dark:border-slate-700/70" />
          <div className="absolute inset-7 rounded-full border border-sky-200 dark:border-[#00f2fe]/30" />

          {/* Rotating Radar Sweep Ray */}
          <div className="absolute inset-2.5 rounded-full hud-scanner pointer-events-none">
            <div className="w-1/2 h-1/2 bg-gradient-to-br from-sky-400/25 dark:from-[#00f2fe]/25 to-transparent rounded-tl-full" />
          </div>

          {/* Crosshair coordinate ticks - positioned outside central hub so nothing clips */}
          <div className="absolute top-2.5 text-[9px] font-mono text-sky-600 dark:text-[#00f2fe]/75 font-bold tracking-wider">
            HUD.01
          </div>
          <div className="absolute bottom-4 text-[8px] font-mono text-slate-500 dark:text-slate-400/80 font-medium tracking-wider">
            RADAR ACTIVE
          </div>
          <div className="absolute -left-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-white/90 dark:bg-[#060b16]/90 border border-slate-200/80 dark:border-slate-800/80 text-[8px] font-mono text-slate-500 dark:text-slate-400 font-medium">
            LAT:0.2ms
          </div>
          <div className="absolute -right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-white/90 dark:bg-[#060b16]/90 border border-slate-200/80 dark:border-slate-800/80 text-[8px] font-mono text-slate-500 dark:text-slate-400 font-medium tabular-nums">
            BUF:{tapCount}/32
          </div>

          {/* Central Interactive Hologram Touch Hub */}
          <button
            type="button"
            onClick={handleTallyTap}
            aria-label={t.standbyTouchHud}
            className="relative z-10 w-28 h-28 rounded-xl bg-white dark:bg-[#131926] border-2 border-sky-400/80 dark:border-[#00f2fe]/60 shadow-[0_4px_20px_rgba(2,132,199,0.16)] dark:shadow-[0_0_25px_rgba(0,240,255,0.2)] flex flex-col items-center justify-center cursor-pointer transition-all duration-200 active:scale-95 group hover:border-[#0284c7] dark:hover:border-[#00f2fe]"
          >
            <span className="absolute top-1.5 left-1.5 w-1.5 h-1.5 border-t-2 border-l-2 border-sky-500 dark:border-[#00f2fe]" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 border-t-2 border-r-2 border-sky-500 dark:border-[#00f2fe]" />
            <span className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 border-b-2 border-l-2 border-sky-500 dark:border-[#00f2fe]" />
            <span className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 border-b-2 border-r-2 border-sky-500 dark:border-[#00f2fe]" />

            <svg
              className="w-16 h-12 text-[#0284c7] dark:text-[#00f2fe] drop-shadow-[0_0_8px_rgba(2,132,199,0.3)] dark:drop-shadow-[0_0_8px_rgba(0,240,255,0.65)]"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              viewBox="0 0 64 48"
              aria-hidden="true"
            >
              <line className="opacity-80" x1="12" x2="12" y1="12" y2="36" />
              <line x1="22" x2="22" y1="7" y2="41" />
              <line className="opacity-80" x1="32" x2="32" y1="14" y2="34" />
              <line x1="42" x2="42" y1="9" y2="39" />
              <line
                className="text-sky-400 dark:text-[#c0c1ff] transition-all duration-300"
                stroke="currentColor"
                strokeDasharray="60"
                strokeDashoffset={isStruck ? 0 : 60}
                strokeWidth="3"
                x1="6"
                x2="48"
                y1="39"
                y2="9"
              />
            </svg>
            <span className="font-mono text-[10px] text-sky-700 dark:text-[#00dbe9] font-bold uppercase tracking-wider mt-1 group-hover:text-[#0284c7] dark:group-hover:text-white">
              {t.standbyTouchHud}
            </span>
          </button>

          {/* Standby Pill Badge */}
          <div className="absolute -bottom-2.5 z-20 bg-white dark:bg-[#1e2636] border border-sky-300 dark:border-[#00f2fe]/40 text-sky-800 dark:text-[#dbfcff] px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#0284c7] dark:bg-[#00f2fe] animate-ping" />
            <span className="font-mono text-[10px] font-bold tracking-widest uppercase">
              {t.standbyPulse}
            </span>
          </div>
        </div>

        {/* Core Engine Ready tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-sky-50 dark:bg-[#171e2c] border border-sky-200 dark:border-slate-700/60 mb-2.5 shadow-xs dark:shadow-none">
          <svg
            className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#00f2fe]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="4" fill="currentColor" />
          </svg>
          <span className="font-mono text-[10px] text-sky-800 dark:text-[#00dbe9] font-semibold uppercase tracking-widest">
            {t.standbyCoreReady}
          </span>
        </div>

        <h1 className="font-display text-2xl sm:text-[28px] text-slate-900 dark:text-[#dbfcff] tracking-tight font-bold mb-1.5 text-balance">
          {t.standbyTitle}
        </h1>
        <p className="font-mono text-xs text-sky-700 dark:text-[#c0c1ff] font-semibold tracking-widest uppercase mb-5">
          {t.standbySubtitle}
        </p>

        {/* Primary CTA */}
        <div className="w-full max-w-xs flex flex-col items-center">
          <button
            type="button"
            onClick={() => onOpenCreate()}
            className="w-full min-h-[52px] py-3.5 px-4 bg-sky-50 hover:bg-sky-100/90 dark:bg-[#00f2fe]/15 dark:hover:bg-[#00f2fe]/25 text-[#0284c7] dark:text-[#00f2fe] border-2 border-[#0284c7] dark:border-[#00f2fe] rounded-xl font-display text-[15px] font-bold tracking-wider uppercase transition-all duration-200 active:scale-[0.98] shadow-sm dark:neon-glow-cta flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v8M8 12h8" strokeLinecap="round" />
            </svg>
            <span>{t.newCounterCta}</span>
          </button>

          {/* 3 Quick Presets */}
          <div className="grid grid-cols-3 gap-2.5 mt-4 w-full">
            <button
              type="button"
              onClick={() =>
                onOpenCreate({
                  name: t.presetHydrationFull,
                  category: 'hydration',
                  step: 1,
                  goal: 8,
                  unit: t.presetHydrationUnit,
                  subtitle: t.presetHydrationSubtitle,
                  multiStep: false,
                })
              }
              className="min-h-[64px] flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl bg-white dark:bg-[#111826] border border-slate-200 dark:border-[#00f2fe]/35 text-slate-800 dark:text-[#dbfcff] hover:border-sky-400 dark:hover:border-[#00f2fe] hover:bg-sky-50/50 dark:hover:bg-[#162033] shadow-xs dark:shadow-none transition-all active:scale-95 cursor-pointer"
            >
              <svg
                className="w-4 h-4 text-[#0284c7] dark:text-[#00f2fe] mb-1.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-slate-700 dark:text-[#dbfcff]">
                {t.presetHydrationShort}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenCreate({
                  name: t.presetWorkoutFull,
                  category: 'fitness',
                  step: 5,
                  goal: 50,
                  unit: 'reps',
                  subtitle: t.presetWorkoutSubtitle,
                  multiStep: false,
                })
              }
              className="min-h-[64px] flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl bg-white dark:bg-[#111826] border border-slate-200 dark:border-[#c0c1ff]/40 text-slate-800 dark:text-[#c0c1ff] hover:border-sky-400 dark:hover:border-[#c0c1ff] hover:bg-sky-50/50 dark:hover:bg-[#162033] shadow-xs dark:shadow-none transition-all active:scale-95 cursor-pointer"
            >
              <svg
                className="w-4 h-4 text-blue-600 dark:text-[#c0c1ff] mb-1.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-slate-700 dark:text-[#c0c1ff]">
                {t.presetWorkoutShort}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenCreate({
                  name: t.presetReadingFull,
                  category: 'reading',
                  step: 5,
                  goal: 50,
                  unit: 'pag',
                  subtitle: t.presetReadingSubtitle,
                  multiStep: true,
                })
              }
              className="min-h-[64px] flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl bg-white dark:bg-[#111826] border border-slate-200 dark:border-emerald-400/40 text-slate-800 dark:text-[#00ffa3] hover:border-sky-400 dark:hover:border-[#00ffa3] hover:bg-sky-50/50 dark:hover:bg-[#162033] shadow-xs dark:shadow-none transition-all active:scale-95 cursor-pointer"
            >
              <svg
                className="w-4 h-4 text-emerald-600 dark:text-[#00ffa3] mb-1.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-slate-700 dark:text-[#00ffa3]">
                {t.presetReadingShort}
              </span>
            </button>
          </div>

          <div className="mt-6 w-full">
            <PrivacyFooter t={t} compact />
          </div>
        </div>
      </div>

      {/* Bottom Action Row — flows cleanly below PrivacyFooter so it never covers text on scroll */}
      <div className="relative z-10 w-full max-w-5xl mx-auto pt-6 flex justify-end">
        <button
          type="button"
          onClick={() => onOpenCreate()}
          aria-label={t.newCounterAria}
          className="h-12 px-5 rounded-xl bg-[#0284c7] hover:bg-sky-600 dark:bg-[#00f2fe] dark:hover:brightness-110 text-white dark:text-[#030d17] font-mono font-extrabold text-xs tracking-widest flex items-center gap-2 border border-sky-300 dark:border-cyan-200 shadow-[0_4px_16px_rgba(2,132,199,0.35)] dark:glow-cyan-btn transition-all active:scale-95 cursor-pointer"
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
  );
}
