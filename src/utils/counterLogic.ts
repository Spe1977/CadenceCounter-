import type {
  AppSettings,
  BackupEnvelope,
  Counter,
  CounterCategory,
  CounterDraft,
  Language,
  SortMode,
} from '../types/cadence';
import { getDefaultColorForCategory, isValidCounterColor } from './counterColors';

export const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
export const MAX_BACKUP_COUNTERS = 500;
const VALID_CATEGORIES: ReadonlySet<CounterCategory> = new Set([
  'hydration',
  'reading',
  'fitness',
  'mindfulness',
  'custom',
]);

export function formatCounterDigits(
  value: number,
  goal: number | null,
  inlineGoal = false,
): string {
  const safeValue = Math.max(0, Math.floor(value));
  if (inlineGoal && goal !== null && goal < 100 && safeValue < 100) {
    return String(safeValue).padStart(2, '0');
  }
  return String(safeValue).padStart(3, '0');
}

export function formatGoalDigits(goal: number): string {
  const safeGoal = Math.max(1, Math.floor(goal));
  return safeGoal < 100 ? String(safeGoal).padStart(2, '0') : String(safeGoal);
}

export function getCounterProgress(counter: Counter): number {
  if (counter.goal !== null && counter.goal > 0) {
    return Math.min(100, Math.max(0, Math.round((counter.value / counter.goal) * 1000) / 10));
  }
  if (counter.value <= 0) return 0;
  // Open-ended counter: smooth bounded fill up to 100%
  return Math.min(100, Math.round((counter.value / (counter.value + counter.step * 5)) * 100));
}

export function getOverallCompletion(counters: Counter[]): number {
  if (counters.length === 0) return 0;
  const total = counters.reduce((acc, counter) => acc + getCounterProgress(counter), 0);
  return Math.round(total / counters.length);
}

export function adjustCounterValue(counter: Counter, delta: number, now = Date.now()): Counter {
  const nextValue = Math.max(0, counter.value + delta);
  return {
    ...counter,
    value: nextValue,
    updatedAt: now,
  };
}

export function resetCounterValue(counter: Counter, now = Date.now()): Counter {
  return {
    ...counter,
    value: 0,
    updatedAt: now,
  };
}

export function resetAllCounters(counters: Counter[], now = Date.now()): Counter[] {
  return counters.map((counter) => resetCounterValue(counter, now));
}

export function filterCounters(
  counters: Counter[],
  category: CounterCategory | 'all',
  onlyIncomplete = false,
): Counter[] {
  return counters.filter((counter) => {
    if (category !== 'all' && counter.category !== category) {
      return false;
    }
    if (onlyIncomplete && getCounterProgress(counter) >= 100) {
      return false;
    }
    return true;
  });
}

export function sortCounters(counters: Counter[], sortMode: SortMode): Counter[] {
  const copy = [...counters];
  switch (sortMode) {
    case 'progress':
      return copy.sort((a, b) => getCounterProgress(b) - getCounterProgress(a));
    case 'name':
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'it', { sensitivity: 'base' }));
    case 'value':
      return copy.sort((a, b) => b.value - a.value);
    case 'manual':
    default:
      return copy;
  }
}

export function nextSortMode(current: SortMode): SortMode {
  const order: SortMode[] = ['manual', 'progress', 'name', 'value'];
  const idx = order.indexOf(current);
  return order[(idx + 1) % order.length];
}

export interface ValidationResult {
  valid: boolean;
  errorKey?: 'nameRequired' | 'goalInvalid' | 'stepInvalid';
}

export const MAX_COUNTER_STEP = 100_000;
export const MAX_COUNTER_GOAL = 1_000_000_000;

export function validateCounterDraft(draft: CounterDraft): ValidationResult {
  if (!draft.name.trim()) {
    return { valid: false, errorKey: 'nameRequired' };
  }
  if (!Number.isInteger(draft.step) || draft.step < 1 || draft.step > MAX_COUNTER_STEP) {
    return { valid: false, errorKey: 'stepInvalid' };
  }
  if (
    draft.goal !== null &&
    (!Number.isInteger(draft.goal) || draft.goal < 1 || draft.goal > MAX_COUNTER_GOAL)
  ) {
    return { valid: false, errorKey: 'goalInvalid' };
  }
  return { valid: true };
}

const LEGACY_STEP_SUBTITLE_RE = /^(Passo|Step):\s*\+\d+(?:\s+.*)?$/i;

export function getDisplaySubtitle(subtitle: string): string {
  const trimmed = subtitle.trim();
  if (!trimmed || LEGACY_STEP_SUBTITLE_RE.test(trimmed)) {
    return '';
  }
  return trimmed;
}

function buildFallbackSubtitle(
  goal: number | null,
  unit: string,
  language: Language,
): string {
  if (goal === null) {
    return '';
  }
  const unitSuffix = unit ? ` ${unit}` : '';
  return language === 'en' ? `Goal: ${goal}${unitSuffix}` : `Obiettivo: ${goal}${unitSuffix}`;
}

export function createCounterFromDraft(
  draft: CounterDraft,
  id: string,
  now = Date.now(),
  language: Language = 'it',
): Counter {
  const trimmedName = draft.name.trim().slice(0, 160);
  const trimmedUnit = draft.unit.trim().slice(0, 32);
  const trimmedSubtitle = draft.subtitle.trim().slice(0, 200);
  const safeStep = Math.min(MAX_COUNTER_STEP, Math.max(1, Math.floor(draft.step)));
  const safeGoal =
    draft.goal !== null ? Math.min(MAX_COUNTER_GOAL, Math.max(1, Math.floor(draft.goal))) : null;

  const safeCategory: CounterCategory = VALID_CATEGORIES.has(draft.category)
    ? draft.category
    : 'custom';
  const safeColor = isValidCounterColor(draft.color)
    ? draft.color
    : getDefaultColorForCategory(safeCategory);

  return {
    id,
    name: trimmedName,
    subtitle: trimmedSubtitle || buildFallbackSubtitle(safeGoal, trimmedUnit, language),
    category: safeCategory,
    color: safeColor,
    value: 0,
    goal: safeGoal,
    step: safeStep,
    unit: trimmedUnit,
    multiStep: Boolean(draft.multiStep),
    createdAt: now,
    updatedAt: now,
  };
}

export function updateCounterFromDraft(
  counter: Counter,
  draft: CounterDraft,
  now = Date.now(),
  language: Language = 'it',
): Counter {
  const trimmedName = draft.name.trim().slice(0, 160);
  const trimmedUnit = draft.unit.trim().slice(0, 32);
  const trimmedSubtitle = draft.subtitle.trim().slice(0, 200);
  const safeStep = Math.min(MAX_COUNTER_STEP, Math.max(1, Math.floor(draft.step)));
  const safeGoal =
    draft.goal !== null ? Math.min(MAX_COUNTER_GOAL, Math.max(1, Math.floor(draft.goal))) : null;
  const safeCategory: CounterCategory = VALID_CATEGORIES.has(draft.category)
    ? draft.category
    : 'custom';
  const safeColor = isValidCounterColor(draft.color)
    ? draft.color
    : isValidCounterColor(counter.color)
      ? counter.color
      : getDefaultColorForCategory(safeCategory);

  const { actionLabel: _removedActionLabel, ...baseCounter } = counter;
  return {
    ...baseCounter,
    name: trimmedName,
    subtitle: trimmedSubtitle || buildFallbackSubtitle(safeGoal, trimmedUnit, language),
    category: safeCategory,
    color: safeColor,
    step: safeStep,
    goal: safeGoal,
    unit: trimmedUnit,
    multiStep: Boolean(draft.multiStep),
    updatedAt: now,
  };
}

export const MIN_BACKUP_PASSWORD_LENGTH = 6;
export const BACKUP_PBKDF2_ITERATIONS = 210_000;
const MIN_ALLOWED_ITERATIONS = 100_000;
const MAX_ALLOWED_ITERATIONS = 2_000_000;
const BACKUP_AAD = new TextEncoder().encode('cadence-counter:v2');

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(encoded: string): Uint8Array<ArrayBuffer> {
  if (!encoded || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    throw new Error('CORRUPT_PAYLOAD');
  }
  const binary = atob(encoded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function getSubtleCrypto(): SubtleCrypto {
  if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.subtle) {
    throw new Error('CRYPTO_UNAVAILABLE');
  }
  return globalThis.crypto.subtle;
}

async function deriveAesKey(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
  usage: 'encrypt' | 'decrypt',
): Promise<CryptoKey> {
  const subtle = getSubtleCrypto();
  const passwordBytes = new TextEncoder().encode(password);
  const baseKey = await subtle.importKey('raw', passwordBytes, 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false,
    [usage],
  );
}

export function inspectBackupEnvelope(content: string): BackupEnvelope {
  if (content.length > MAX_BACKUP_BYTES) {
    throw new Error('BACKUP_TOO_LARGE');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('INVALID_JSON');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('INVALID_ENVELOPE');
  }

  const candidate = parsed as Record<string, unknown>;
  const iterations = candidate.iterations;
  if (
    candidate.app !== 'cadence-counter' ||
    candidate.version !== 2 ||
    candidate.algorithm !== 'AES-GCM' ||
    candidate.kdf !== 'PBKDF2-SHA256' ||
    typeof iterations !== 'number' ||
    !Number.isInteger(iterations) ||
    iterations < MIN_ALLOWED_ITERATIONS ||
    iterations > MAX_ALLOWED_ITERATIONS ||
    typeof candidate.salt !== 'string' ||
    typeof candidate.iv !== 'string' ||
    typeof candidate.ciphertext !== 'string' ||
    typeof candidate.exportedAt !== 'string'
  ) {
    throw new Error('INVALID_ENVELOPE');
  }

  const saltBytes = base64ToBytes(candidate.salt);
  const ivBytes = base64ToBytes(candidate.iv);
  const cipherBytes = base64ToBytes(candidate.ciphertext);
  if (saltBytes.length !== 16 || ivBytes.length !== 12 || cipherBytes.length < 16) {
    throw new Error('CORRUPT_PAYLOAD');
  }

  return {
    app: 'cadence-counter',
    version: 2,
    algorithm: 'AES-GCM',
    kdf: 'PBKDF2-SHA256',
    iterations,
    salt: candidate.salt,
    iv: candidate.iv,
    exportedAt: candidate.exportedAt,
    ciphertext: candidate.ciphertext,
  };
}

export async function encryptBackup(
  counters: Counter[],
  settings: AppSettings,
  password: string,
  exportedAt = new Date().toISOString(),
): Promise<string> {
  if (!password) {
    throw new Error('PASSWORD_REQUIRED');
  }
  if (password.length < MIN_BACKUP_PASSWORD_LENGTH) {
    throw new Error('PASSWORD_TOO_SHORT');
  }

  const subtle = getSubtleCrypto();
  const salt = new Uint8Array(new ArrayBuffer(16));
  const iv = new Uint8Array(new ArrayBuffer(12));
  globalThis.crypto.getRandomValues(salt);
  globalThis.crypto.getRandomValues(iv);

  const key = await deriveAesKey(password, salt, BACKUP_PBKDF2_ITERATIONS, 'encrypt');
  const plaintext = new TextEncoder().encode(JSON.stringify({ counters, settings }));
  const encryptedBuffer = await subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
      additionalData: BACKUP_AAD,
    },
    key,
    plaintext,
  );

  const envelope: BackupEnvelope = {
    app: 'cadence-counter',
    version: 2,
    algorithm: 'AES-GCM',
    kdf: 'PBKDF2-SHA256',
    iterations: BACKUP_PBKDF2_ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    exportedAt,
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuffer)),
  };

  return JSON.stringify(envelope, null, 2);
}

function sanitizeImportedCounter(item: unknown): Counter {
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    throw new Error('INVALID_SCHEMA');
  }
  const raw = item as Record<string, unknown>;
  if (typeof raw.id !== 'string' || !raw.id.trim() || raw.id.length > 128) {
    throw new Error('INVALID_SCHEMA');
  }
  if (typeof raw.name !== 'string' || !raw.name.trim() || raw.name.length > 160) {
    throw new Error('INVALID_SCHEMA');
  }
  const value = typeof raw.value === 'number' && Number.isFinite(raw.value) ? Math.max(0, Math.floor(raw.value)) : -1;
  const step = typeof raw.step === 'number' && Number.isFinite(raw.step) ? Math.floor(raw.step) : -1;
  if (value < 0 || step < 1 || step > MAX_COUNTER_STEP) {
    throw new Error('INVALID_SCHEMA');
  }

  let goal: number | null = null;
  if (raw.goal !== null && raw.goal !== undefined) {
    if (typeof raw.goal !== 'number' || !Number.isFinite(raw.goal) || Math.floor(raw.goal) < 1) {
      throw new Error('INVALID_SCHEMA');
    }
    goal = Math.min(MAX_COUNTER_GOAL, Math.floor(raw.goal));
  }

  const category: CounterCategory =
    typeof raw.category === 'string' && VALID_CATEGORIES.has(raw.category as CounterCategory)
      ? (raw.category as CounterCategory)
      : 'custom';

  const now = Date.now();
  const createdAt =
    typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : now;
  const updatedAt =
    typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : now;

  const sanitized: Counter = {
    id: raw.id.trim(),
    name: raw.name.trim(),
    subtitle: typeof raw.subtitle === 'string' ? raw.subtitle.slice(0, 200) : '',
    category,
    value,
    goal,
    step,
    unit: typeof raw.unit === 'string' ? raw.unit.trim().slice(0, 32) : '',
    multiStep: Boolean(raw.multiStep),
    createdAt,
    updatedAt,
  };
  if (typeof raw.actionLabel === 'string' && raw.actionLabel.trim()) {
    sanitized.actionLabel = raw.actionLabel.trim().slice(0, 48);
  }
  if (isValidCounterColor(raw.color)) {
    sanitized.color = raw.color;
  }
  return sanitized;
}

function sanitizeImportedSettings(raw: unknown): AppSettings {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('INVALID_SCHEMA');
  }
  const s = raw as Record<string, unknown>;
  return {
    theme: s.theme === 'light' ? 'light' : 'dark',
    language: s.language === 'en' ? 'en' : 'it',
    volumeKeys: typeof s.volumeKeys === 'boolean' ? s.volumeKeys : true,
    gestureSwipe: typeof s.gestureSwipe === 'boolean' ? s.gestureSwipe : true,
    hapticFeedback: typeof s.hapticFeedback === 'boolean' ? s.hapticFeedback : true,
  };
}

export async function decryptBackup(
  content: string,
  password: string,
): Promise<{ counters: Counter[]; settings: AppSettings }> {
  const envelope = inspectBackupEnvelope(content);
  if (!password) {
    throw new Error('PASSWORD_REQUIRED');
  }

  const subtle = getSubtleCrypto();
  const salt = base64ToBytes(envelope.salt);
  const iv = base64ToBytes(envelope.iv);
  const cipherBytes = base64ToBytes(envelope.ciphertext);

  const key = await deriveAesKey(password, salt, envelope.iterations, 'decrypt');

  let decryptedBuffer: ArrayBuffer;
  try {
    decryptedBuffer = await subtle.decrypt(
      {
        name: 'AES-GCM',
        iv,
        additionalData: BACKUP_AAD,
      },
      key,
      cipherBytes,
    );
  } catch {
    throw new Error('WRONG_PASSWORD');
  }

  let data: { counters?: unknown; settings?: unknown };
  try {
    const decodedRaw = new TextDecoder().decode(decryptedBuffer);
    data = JSON.parse(decodedRaw) as { counters?: unknown; settings?: unknown };
  } catch {
    throw new Error('INVALID_SCHEMA');
  }

  if (!Array.isArray(data.counters) || data.counters.length > MAX_BACKUP_COUNTERS) {
    throw new Error('INVALID_SCHEMA');
  }

  const seenIds = new Set<string>();
  const sanitizedCounters: Counter[] = [];
  for (const item of data.counters) {
    const clean = sanitizeImportedCounter(item);
    if (seenIds.has(clean.id)) {
      throw new Error('INVALID_SCHEMA');
    }
    seenIds.add(clean.id);
    sanitizedCounters.push(clean);
  }

  const sanitizedSettings = sanitizeImportedSettings(data.settings);

  return {
    counters: sanitizedCounters,
    settings: sanitizedSettings,
  };
}
