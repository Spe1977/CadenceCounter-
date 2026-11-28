export type ThemeMode = 'dark' | 'light';

export type Language = 'it' | 'en';

export type CounterCategory =
  | 'hydration'
  | 'reading'
  | 'fitness'
  | 'mindfulness'
  | 'custom';

export type CounterColor =
  | 'cyan'
  | 'emerald'
  | 'blue'
  | 'purple'
  | 'amber'
  | 'orange'
  | 'rose'
  | 'fuchsia';

export type SortMode = 'manual' | 'progress' | 'name' | 'value';

export type AppView = 'home' | 'settings';

export interface Counter {
  id: string;
  name: string;
  subtitle: string;
  category: CounterCategory;
  color?: CounterColor;
  value: number;
  goal: number | null;
  step: number;
  unit: string;
  actionLabel?: string;
  multiStep?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface AppSettings {
  theme: ThemeMode;
  language: Language;
  volumeKeys: boolean;
  gestureSwipe: boolean;
  hapticFeedback: boolean;
}

export interface CounterDraft {
  name: string;
  subtitle: string;
  category: CounterCategory;
  color?: CounterColor;
  step: number;
  goal: number | null;
  unit: string;
  multiStep: boolean;
}

export interface BackupEnvelope {
  app: 'cadence-counter';
  version: 2;
  algorithm: 'AES-GCM';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  iv: string;
  exportedAt: string;
  ciphertext: string;
}
