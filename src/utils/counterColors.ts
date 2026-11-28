import type { Counter, CounterCategory, CounterColor } from '../types/cadence';

export const COUNTER_COLORS: readonly CounterColor[] = [
  'cyan',
  'emerald',
  'blue',
  'purple',
  'amber',
  'orange',
  'rose',
  'fuchsia',
] as const;

const VALID_COLOR_SET = new Set<string>(COUNTER_COLORS);

export function isValidCounterColor(value: unknown): value is CounterColor {
  return typeof value === 'string' && VALID_COLOR_SET.has(value);
}

export const DEFAULT_CATEGORY_COLORS: Record<CounterCategory, CounterColor> = {
  hydration: 'cyan',
  reading: 'emerald',
  fitness: 'blue',
  mindfulness: 'purple',
  custom: 'cyan',
};

export function getDefaultColorForCategory(category: CounterCategory): CounterColor {
  return DEFAULT_CATEGORY_COLORS[category] ?? 'cyan';
}

export function resolveCounterColor(
  counter: Pick<Counter, 'category' | 'color'>,
): CounterColor {
  return isValidCounterColor(counter.color)
    ? counter.color
    : getDefaultColorForCategory(counter.category);
}

export interface CounterColorTheme {
  cardBorder: string;
  selectedRing: string;
  dot: string;
  label: string;
  digits: string;
  bar: string;
  primaryBtn: string;
  multiHighlight: string;
  swatchDot: string;
  swatchActive: string;
}

export const COUNTER_COLOR_THEMES: Record<CounterColor, CounterColorTheme> = {
  cyan: {
    cardBorder: 'border-sky-200 dark:border-cyan-500/30 shadow-sm dark:glow-cyan-card',
    selectedRing: 'ring-1 ring-[#0284c7]/45 dark:ring-[#00f2fe]/45',
    dot: 'bg-[#0284c7] dark:bg-[#00f2fe] dark:shadow-[0_0_8px_#00f2fe]',
    label: 'text-[#0284c7] dark:text-[#00f2fe]',
    digits: 'text-[#0284c7] glow-cyan-light dark:text-[#00f2fe] dark:glow-cyan-text',
    bar: 'bg-[#0284c7] dark:bg-[#00f2fe] shadow-[0_0_8px_rgba(2,132,199,0.4)] dark:shadow-[0_0_8px_#00f2fe]',
    primaryBtn:
      'border-2 border-[#0284c7] dark:border dark:border-[#00f2fe]/70 bg-sky-50/80 dark:bg-cyan-950/25 text-[#0369a1] dark:text-[#00f2fe] hover:bg-sky-100/80 dark:hover:bg-cyan-900/35 dark:shadow-[0_0_12px_rgba(0,242,254,0.14)]',
    multiHighlight:
      'border-2 border-[#0284c7] dark:border dark:border-[#00f2fe]/65 bg-sky-50/80 dark:bg-cyan-950/35 text-[#0369a1] dark:text-[#00f2fe] hover:bg-sky-100/80 dark:hover:bg-cyan-900/40',
    swatchDot: 'bg-[#0284c7] dark:bg-[#00f2fe]',
    swatchActive:
      'border-2 border-[#0284c7] dark:border-[#00f2fe] bg-sky-50 dark:bg-cyan-950/40 text-[#0369a1] dark:text-[#00f2fe] font-bold',
  },
  emerald: {
    cardBorder: 'border-emerald-200 dark:border-emerald-500/30 shadow-sm dark:glow-emerald-card',
    selectedRing: 'ring-1 ring-emerald-600/45 dark:ring-[#00ffa3]/45',
    dot: 'bg-emerald-600 dark:bg-[#00ffa3] dark:shadow-[0_0_8px_#00ffa3]',
    label: 'text-emerald-700 dark:text-[#00ffa3]',
    digits: 'text-emerald-600 glow-emerald-light dark:text-[#00ffa3] dark:glow-green-text',
    bar: 'bg-emerald-600 dark:bg-[#00ffa3] shadow-[0_0_8px_rgba(5,150,105,0.4)] dark:shadow-[0_0_8px_#00ffa3]',
    primaryBtn:
      'border-2 border-emerald-600 dark:border dark:border-emerald-400/65 bg-emerald-50/80 dark:bg-emerald-950/25 text-emerald-700 dark:text-[#00ffa3] hover:bg-emerald-100/80 dark:hover:bg-emerald-900/35 dark:shadow-[0_0_12px_rgba(0,255,163,0.12)]',
    multiHighlight:
      'border-2 border-emerald-600 dark:border dark:border-emerald-400/60 bg-emerald-50/80 dark:bg-emerald-950/35 text-emerald-700 dark:text-[#00ffa3] hover:bg-emerald-100/80 dark:hover:bg-emerald-900/40',
    swatchDot: 'bg-emerald-600 dark:bg-[#00ffa3]',
    swatchActive:
      'border-2 border-emerald-600 dark:border-[#00ffa3] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-[#00ffa3] font-bold',
  },
  blue: {
    cardBorder: 'border-blue-200 dark:border-blue-500/30 shadow-sm dark:glow-blue-card',
    selectedRing: 'ring-1 ring-blue-600/45 dark:ring-blue-400/45',
    dot: 'bg-blue-600 dark:bg-[#4f8cff] dark:shadow-[0_0_8px_#4f8cff]',
    label: 'text-blue-700 dark:text-[#60a5fa]',
    digits: 'text-blue-600 glow-blue-light dark:text-[#60a5fa] dark:glow-blue-text',
    bar: 'bg-blue-600 dark:bg-[#4f8cff] shadow-[0_0_8px_rgba(37,99,235,0.4)] dark:shadow-[0_0_8px_#4f8cff]',
    primaryBtn:
      'border-2 border-blue-600 dark:border dark:border-blue-400/65 bg-blue-50/80 dark:bg-blue-950/25 text-blue-700 dark:text-[#60a5fa] hover:bg-blue-100/80 dark:hover:bg-blue-900/35 dark:shadow-[0_0_12px_rgba(79,140,255,0.14)]',
    multiHighlight:
      'border-2 border-blue-600 dark:border dark:border-blue-400/60 bg-blue-50/80 dark:bg-blue-950/35 text-blue-700 dark:text-[#60a5fa] hover:bg-blue-100/80 dark:hover:bg-blue-900/40',
    swatchDot: 'bg-blue-600 dark:bg-[#4f8cff]',
    swatchActive:
      'border-2 border-blue-600 dark:border-[#60a5fa] bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-[#60a5fa] font-bold',
  },
  purple: {
    cardBorder: 'border-purple-200 dark:border-purple-500/30 shadow-sm dark:glow-purple-card',
    selectedRing: 'ring-1 ring-purple-600/45 dark:ring-[#bf5af2]/45',
    dot: 'bg-purple-600 dark:bg-[#bf5af2] dark:shadow-[0_0_8px_#bf5af2]',
    label: 'text-purple-700 dark:text-[#c77dff]',
    digits: 'text-purple-600 glow-purple-light dark:text-[#c77dff] dark:glow-purple-text',
    bar: 'bg-purple-600 dark:bg-[#bf5af2] shadow-[0_0_8px_rgba(147,51,234,0.4)] dark:shadow-[0_0_8px_#bf5af2]',
    primaryBtn:
      'border-2 border-purple-600 dark:border dark:border-purple-400/65 bg-purple-50/80 dark:bg-purple-950/25 text-purple-700 dark:text-[#c77dff] hover:bg-purple-100/80 dark:hover:bg-purple-900/35 dark:shadow-[0_0_12px_rgba(191,90,242,0.14)]',
    multiHighlight:
      'border-2 border-purple-600 dark:border dark:border-purple-400/60 bg-purple-50/80 dark:bg-purple-950/35 text-purple-700 dark:text-[#c77dff] hover:bg-purple-100/80 dark:hover:bg-purple-900/40',
    swatchDot: 'bg-purple-600 dark:bg-[#bf5af2]',
    swatchActive:
      'border-2 border-purple-600 dark:border-[#c77dff] bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-[#c77dff] font-bold',
  },
  amber: {
    cardBorder: 'border-amber-200 dark:border-amber-400/30 shadow-sm dark:glow-amber-card',
    selectedRing: 'ring-1 ring-amber-600/45 dark:ring-amber-400/45',
    dot: 'bg-amber-600 dark:bg-[#fbbf24] dark:shadow-[0_0_8px_#fbbf24]',
    label: 'text-amber-700 dark:text-[#fbbf24]',
    digits: 'text-amber-700 glow-amber-light dark:text-[#fbbf24] dark:glow-amber-text',
    bar: 'bg-amber-600 dark:bg-[#fbbf24] shadow-[0_0_8px_rgba(217,119,6,0.38)] dark:shadow-[0_0_8px_#fbbf24]',
    primaryBtn:
      'border-2 border-amber-600 dark:border dark:border-amber-400/65 bg-amber-50/80 dark:bg-amber-950/25 text-amber-800 dark:text-[#fbbf24] hover:bg-amber-100/80 dark:hover:bg-amber-900/35 dark:shadow-[0_0_12px_rgba(251,191,36,0.14)]',
    multiHighlight:
      'border-2 border-amber-600 dark:border dark:border-amber-400/60 bg-amber-50/80 dark:bg-amber-950/35 text-amber-800 dark:text-[#fbbf24] hover:bg-amber-100/80 dark:hover:bg-amber-900/40',
    swatchDot: 'bg-amber-600 dark:bg-[#fbbf24]',
    swatchActive:
      'border-2 border-amber-600 dark:border-[#fbbf24] bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-[#fbbf24] font-bold',
  },
  orange: {
    cardBorder: 'border-orange-200 dark:border-orange-400/30 shadow-sm dark:glow-orange-card',
    selectedRing: 'ring-1 ring-orange-600/45 dark:ring-orange-400/45',
    dot: 'bg-orange-600 dark:bg-[#ff8a3d] dark:shadow-[0_0_8px_#ff8a3d]',
    label: 'text-orange-700 dark:text-[#ff8a3d]',
    digits: 'text-orange-600 glow-orange-light dark:text-[#ff8a3d] dark:glow-orange-text',
    bar: 'bg-orange-600 dark:bg-[#ff8a3d] shadow-[0_0_8px_rgba(234,88,12,0.4)] dark:shadow-[0_0_8px_#ff8a3d]',
    primaryBtn:
      'border-2 border-orange-600 dark:border dark:border-orange-400/65 bg-orange-50/80 dark:bg-orange-950/25 text-orange-700 dark:text-[#ff8a3d] hover:bg-orange-100/80 dark:hover:bg-orange-900/35 dark:shadow-[0_0_12px_rgba(255,138,61,0.14)]',
    multiHighlight:
      'border-2 border-orange-600 dark:border dark:border-orange-400/60 bg-orange-50/80 dark:bg-orange-950/35 text-orange-700 dark:text-[#ff8a3d] hover:bg-orange-100/80 dark:hover:bg-orange-900/40',
    swatchDot: 'bg-orange-600 dark:bg-[#ff8a3d]',
    swatchActive:
      'border-2 border-orange-600 dark:border-[#ff8a3d] bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-[#ff8a3d] font-bold',
  },
  rose: {
    cardBorder: 'border-rose-200 dark:border-rose-500/30 shadow-sm dark:glow-rose-card',
    selectedRing: 'ring-1 ring-rose-600/45 dark:ring-rose-400/45',
    dot: 'bg-rose-600 dark:bg-[#ff5c8a] dark:shadow-[0_0_8px_#ff5c8a]',
    label: 'text-rose-700 dark:text-[#ff5c8a]',
    digits: 'text-rose-600 glow-rose-light dark:text-[#ff5c8a] dark:glow-rose-text',
    bar: 'bg-rose-600 dark:bg-[#ff5c8a] shadow-[0_0_8px_rgba(225,29,72,0.4)] dark:shadow-[0_0_8px_#ff5c8a]',
    primaryBtn:
      'border-2 border-rose-600 dark:border dark:border-rose-400/65 bg-rose-50/80 dark:bg-rose-950/25 text-rose-700 dark:text-[#ff5c8a] hover:bg-rose-100/80 dark:hover:bg-rose-900/35 dark:shadow-[0_0_12px_rgba(255,92,138,0.14)]',
    multiHighlight:
      'border-2 border-rose-600 dark:border dark:border-rose-400/60 bg-rose-50/80 dark:bg-rose-950/35 text-rose-700 dark:text-[#ff5c8a] hover:bg-rose-100/80 dark:hover:bg-rose-900/40',
    swatchDot: 'bg-rose-600 dark:bg-[#ff5c8a]',
    swatchActive:
      'border-2 border-rose-600 dark:border-[#ff5c8a] bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-[#ff5c8a] font-bold',
  },
  fuchsia: {
    cardBorder: 'border-fuchsia-200 dark:border-fuchsia-500/30 shadow-sm dark:glow-fuchsia-card',
    selectedRing: 'ring-1 ring-fuchsia-600/45 dark:ring-fuchsia-400/45',
    dot: 'bg-fuchsia-600 dark:bg-[#f06bff] dark:shadow-[0_0_8px_#f06bff]',
    label: 'text-fuchsia-700 dark:text-[#f06bff]',
    digits: 'text-fuchsia-600 glow-fuchsia-light dark:text-[#f06bff] dark:glow-fuchsia-text',
    bar: 'bg-fuchsia-600 dark:bg-[#f06bff] shadow-[0_0_8px_rgba(192,38,211,0.4)] dark:shadow-[0_0_8px_#f06bff]',
    primaryBtn:
      'border-2 border-fuchsia-600 dark:border dark:border-fuchsia-400/65 bg-fuchsia-50/80 dark:bg-fuchsia-950/25 text-fuchsia-700 dark:text-[#f06bff] hover:bg-fuchsia-100/80 dark:hover:bg-fuchsia-900/35 dark:shadow-[0_0_12px_rgba(240,107,255,0.14)]',
    multiHighlight:
      'border-2 border-fuchsia-600 dark:border dark:border-fuchsia-400/60 bg-fuchsia-50/80 dark:bg-fuchsia-950/35 text-fuchsia-700 dark:text-[#f06bff] hover:bg-fuchsia-100/80 dark:hover:bg-fuchsia-900/40',
    swatchDot: 'bg-fuchsia-600 dark:bg-[#f06bff]',
    swatchActive:
      'border-2 border-fuchsia-600 dark:border-[#f06bff] bg-fuchsia-50 dark:bg-fuchsia-950/40 text-fuchsia-700 dark:text-[#f06bff] font-bold',
  },
};
