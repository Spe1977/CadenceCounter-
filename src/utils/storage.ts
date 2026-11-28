import type { AppSettings, Counter, CounterColor } from '../types/cadence';
import { isValidCounterColor } from './counterColors';
import { triggerNativeHaptic } from './nativeBridge';

const COUNTERS_KEY = 'cadence_counters_v1';
const SETTINGS_KEY = 'cadence_settings_v1';
const INITIALIZED_KEY = 'cadence_initialized_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  language: 'it',
  volumeKeys: true,
  gestureSwipe: true,
  hapticFeedback: true,
};

export function createSeedCounters(): Counter[] {
  const now = Date.now();
  return [
    {
      id: 'seed-hydration',
      name: 'Bicchieri d’acqua',
      subtitle: '250ml • Obiettivo: 8',
      category: 'hydration',
      value: 7,
      goal: 8,
      step: 1,
      unit: 'bicchiere',
      actionLabel: '+1 BICCHIERE',
      multiStep: false,
      createdAt: now - 4000,
      updatedAt: now - 4000,
    },
    {
      id: 'seed-reading',
      name: 'Pagine lette oggi',
      subtitle: 'Capitolo 4 • Sessione attiva',
      category: 'reading',
      value: 42,
      goal: 65,
      step: 5,
      unit: 'pag',
      multiStep: true,
      createdAt: now - 3000,
      updatedAt: now - 3000,
    },
    {
      id: 'seed-fitness',
      name: 'Ripetizioni Flessioni',
      subtitle: 'Set rapido (+5 reps)',
      category: 'fitness',
      value: 65,
      goal: 87,
      step: 5,
      unit: 'reps',
      actionLabel: '+5 REPS',
      multiStep: false,
      createdAt: now - 2000,
      updatedAt: now - 2000,
    },
    {
      id: 'seed-mindfulness',
      name: 'Minuti Respirazione Zen',
      subtitle: 'Sessione mattutina attiva',
      category: 'mindfulness',
      value: 18,
      goal: 36,
      step: 1,
      unit: 'min',
      actionLabel: '+1 MINUTO',
      multiStep: false,
      createdAt: now - 1000,
      updatedAt: now - 1000,
    },
  ];
}

export function loadCounters(): Counter[] {
  try {
    const initialized = localStorage.getItem(INITIALIZED_KEY);
    const raw = localStorage.getItem(COUNTERS_KEY);
    if (!initialized && raw === null) {
      const seeded = createSeedCounters();
      localStorage.setItem(COUNTERS_KEY, JSON.stringify(seeded));
      localStorage.setItem(INITIALIZED_KEY, '1');
      return seeded;
    }
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seenIds = new Set<string>();
    const results: Counter[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const r = item as Record<string, unknown>;
      if (
        typeof r.id !== 'string' ||
        r.id.trim().length === 0 ||
        typeof r.name !== 'string' ||
        r.name.trim().length === 0 ||
        typeof r.value !== 'number' ||
        !Number.isFinite(r.value) ||
        typeof r.step !== 'number' ||
        !Number.isFinite(r.step) ||
        r.step < 1
      ) {
        continue;
      }

      const id = r.id.trim().slice(0, 128);
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      const category =
        r.category === 'hydration' ||
        r.category === 'reading' ||
        r.category === 'fitness' ||
        r.category === 'mindfulness' ||
        r.category === 'custom'
          ? r.category
          : 'custom';
      const goal =
        typeof r.goal === 'number' && Number.isFinite(r.goal) && Math.floor(r.goal) >= 1
          ? Math.min(1_000_000_000, Math.floor(r.goal))
          : null;
      const now = Date.now();
      const counter: Counter = {
        id,
        name: r.name.trim().slice(0, 160),
        subtitle: typeof r.subtitle === 'string' ? r.subtitle.slice(0, 200) : '',
        category,
        value: Math.max(0, Math.floor(r.value)),
        goal,
        step: Math.min(100_000, Math.max(1, Math.floor(r.step))),
        unit: typeof r.unit === 'string' ? r.unit.trim().slice(0, 32) : '',
        multiStep: Boolean(r.multiStep),
        createdAt:
          typeof r.createdAt === 'number' && Number.isFinite(r.createdAt) ? r.createdAt : now,
        updatedAt:
          typeof r.updatedAt === 'number' && Number.isFinite(r.updatedAt) ? r.updatedAt : now,
      };
      if (typeof r.actionLabel === 'string' && r.actionLabel.trim()) {
        counter.actionLabel = r.actionLabel.trim().slice(0, 48);
      }
      if (isValidCounterColor(r.color)) {
        counter.color = r.color;
      }
      results.push(counter);
    }
    return results;
  } catch {
    return createSeedCounters();
  }
}

export function saveCounters(counters: Counter[]): void {
  try {
    localStorage.setItem(COUNTERS_KEY, JSON.stringify(counters));
    localStorage.setItem(INITIALIZED_KEY, '1');
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      language: parsed.language === 'en' ? 'en' : 'it',
      volumeKeys: typeof parsed.volumeKeys === 'boolean' ? parsed.volumeKeys : true,
      gestureSwipe: typeof parsed.gestureSwipe === 'boolean' ? parsed.gestureSwipe : true,
      hapticFeedback: typeof parsed.hapticFeedback === 'boolean' ? parsed.hapticFeedback : true,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

const DRAFT_STORAGE_KEY = 'cadence_modal_draft_v1';
const SELECTED_COUNTER_KEY = 'cadence_selected_counter_v1';

export interface SavedModalDraft {
  name: string;
  subtitle: string;
  category: 'hydration' | 'reading' | 'fitness' | 'mindfulness' | 'custom';
  color?: CounterColor;
  step: number;
  goalInput: string;
  unit: string;
  multiStep: boolean;
}

export function loadModalDraft(): SavedModalDraft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedModalDraft>;
    if (typeof parsed.name !== 'string') return null;
    const draft: SavedModalDraft = {
      name: parsed.name,
      subtitle: typeof parsed.subtitle === 'string' ? parsed.subtitle : '',
      category:
        parsed.category === 'hydration' ||
        parsed.category === 'reading' ||
        parsed.category === 'fitness' ||
        parsed.category === 'mindfulness' ||
        parsed.category === 'custom'
          ? parsed.category
          : 'hydration',
      step: typeof parsed.step === 'number' && Number.isInteger(parsed.step) && parsed.step >= 1 ? parsed.step : 1,
      goalInput: typeof parsed.goalInput === 'string' ? parsed.goalInput : '',
      unit: typeof parsed.unit === 'string' ? parsed.unit : '',
      multiStep: Boolean(parsed.multiStep),
    };
    if (isValidCounterColor(parsed.color)) {
      draft.color = parsed.color;
    }
    return draft;
  } catch {
    return null;
  }
}

export function saveModalDraft(draft: SavedModalDraft): void {
  try {
    sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage errors
  }
}

export function clearModalDraft(): void {
  try {
    sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadSelectedCounterId(): string | null {
  try {
    return sessionStorage.getItem(SELECTED_COUNTER_KEY);
  } catch {
    return null;
  }
}

export function saveSelectedCounterId(id: string | null): void {
  try {
    if (id) {
      sessionStorage.setItem(SELECTED_COUNTER_KEY, id);
    } else {
      sessionStorage.removeItem(SELECTED_COUNTER_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearAllLocalData(): void {
  try {
    localStorage.setItem(COUNTERS_KEY, JSON.stringify([]));
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
    localStorage.setItem(INITIALIZED_KEY, '1');
    clearModalDraft();
    saveSelectedCounterId(null);
  } catch {
    // Ignore storage quota errors
  }
}

export function triggerHaptic(enabled: boolean, pattern: number | number[] = 18): void {
  triggerNativeHaptic(enabled, pattern);
}
