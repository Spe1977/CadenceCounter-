import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearAllLocalData,
  clearModalDraft,
  createSeedCounters,
  DEFAULT_SETTINGS,
  loadCounters,
  loadModalDraft,
  loadSelectedCounterId,
  loadSettings,
  saveCounters,
  saveModalDraft,
  saveSelectedCounterId,
  saveSettings,
  triggerHaptic,
} from '../utils/storage';
import { adjustCounterValue, createCounterFromDraft } from '../utils/counterLogic';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

function installMemoryLocalStorage(): MemoryStorage {
  const storage = new MemoryStorage();
  const session = new MemoryStorage();
  Object.defineProperty(globalThis, 'localStorage', {
    value: storage,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    value: session,
    configurable: true,
    writable: true,
  });
  return storage;
}

test('first-run loadCounters seeds the 4 default Cadence counters and persists initialization', () => {
  installMemoryLocalStorage();

  const initial = loadCounters();
  assert.equal(initial.length, 4);
  assert.deepEqual(
    initial.map((c) => c.id),
    ['seed-hydration', 'seed-reading', 'seed-fitness', 'seed-mindfulness'],
  );

  // Subsequent load reads persisted items without duplicating
  const reloaded = loadCounters();
  assert.equal(reloaded.length, 4);
});

test('CRUD persistence roundtrip saves create, increment, edit, and delete operations', () => {
  installMemoryLocalStorage();

  let counters = loadCounters();

  // Create
  const added = createCounterFromDraft(
    {
      name: 'Deep Work Blocks',
      subtitle: '25 min Pomodoro',
      category: 'custom',
      step: 1,
      goal: 6,
      unit: 'blk',
      multiStep: false,
    },
    'pomodoro-1',
    1000,
  );
  counters = [added, ...counters];
  saveCounters(counters);
  assert.equal(loadCounters().length, 5);
  assert.equal(loadCounters()[0].name, 'Deep Work Blocks');

  // Increment
  counters = counters.map((c) => (c.id === 'pomodoro-1' ? adjustCounterValue(c, 2, 1100) : c));
  saveCounters(counters);
  assert.equal(loadCounters().find((c) => c.id === 'pomodoro-1')?.value, 2);

  // Delete all counters -> must stay empty on reload (Standby state), NOT re-seed
  saveCounters([]);
  assert.deepEqual(loadCounters(), []);
});

test('clearAllLocalData erases counters, resets settings to defaults, and preserves Standby state on reload', () => {
  installMemoryLocalStorage();

  loadCounters();
  saveSettings({
    theme: 'light',
    language: 'en',
    volumeKeys: false,
    gestureSwipe: false,
    hapticFeedback: false,
  });

  clearAllLocalData();

  assert.deepEqual(loadCounters(), []);
  assert.deepEqual(loadSettings(), DEFAULT_SETTINGS);
});

test('loadSettings persists valid preferences and safely normalizes corrupted or partial payloads', () => {
  const storage = installMemoryLocalStorage();

  // Defaults on clean boot
  assert.deepEqual(loadSettings(), DEFAULT_SETTINGS);

  // Full custom save
  saveSettings({
    theme: 'light',
    language: 'en',
    volumeKeys: false,
    gestureSwipe: true,
    hapticFeedback: false,
  });
  const loaded = loadSettings();
  assert.equal(loaded.theme, 'light');
  assert.equal(loaded.language, 'en');
  assert.equal(loaded.volumeKeys, false);
  assert.equal(loaded.gestureSwipe, true);
  assert.equal(loaded.hapticFeedback, false);

  // Partial/invalid enum values fall back safely
  storage.setItem(
    'cadence_settings_v1',
    JSON.stringify({ theme: 'neon-invalid', language: 'fr', volumeKeys: 'yes' }),
  );
  const normalized = loadSettings();
  assert.deepEqual(normalized, DEFAULT_SETTINGS);

  // Corrupted JSON recovers without throwing
  storage.setItem('cadence_settings_v1', '{broken-json');
  assert.deepEqual(loadSettings(), DEFAULT_SETTINGS);
});

test('loadCounters recovers gracefully from corrupted JSON in storage', () => {
  const storage = installMemoryLocalStorage();
  storage.setItem('cadence_initialized_v1', '1');
  storage.setItem('cadence_counters_v1', '{not-valid-json');

  const recovered = loadCounters();
  assert.equal(recovered.length, createSeedCounters().length);
});

test('loadCounters filters out null or malformed array entries and normalizes partial valid counters', () => {
  const storage = installMemoryLocalStorage();
  storage.setItem('cadence_initialized_v1', '1');
  storage.setItem(
    'cadence_counters_v1',
    JSON.stringify([
      null,
      'corrupt-string',
      {},
      { id: '   ', name: 'Missing ID', value: 1, step: 1 },
      { id: 'bad-step', name: 'Bad Step', value: 1, step: 0 },
      {
        id: 'valid-1',
        name: '  Clean Counter  ',
        subtitle: 123,
        category: 'nonexistent-category',
        value: -5,
        step: 2,
        goal: -10,
        unit: 'reps',
        multiStep: true,
        createdAt: 'bad-date',
        updatedAt: 'bad-date',
      },
    ]),
  );

  const loaded = loadCounters();
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].id, 'valid-1');
  assert.equal(loaded[0].name, 'Clean Counter');
  assert.equal(loaded[0].subtitle, '');
  assert.equal(loaded[0].category, 'custom');
  assert.equal(loaded[0].value, 0);
  assert.equal(loaded[0].step, 2);
  assert.equal(loaded[0].goal, null);
  assert.equal(loaded[0].multiStep, true);
  assert.equal(typeof loaded[0].createdAt, 'number');
  assert.equal(typeof loaded[0].updatedAt, 'number');
});

test('loadCounters deduplicates duplicate IDs and clamps out-of-range step, goal, and string lengths', () => {
  const storage = installMemoryLocalStorage();
  storage.setItem('cadence_initialized_v1', '1');
  storage.setItem(
    'cadence_counters_v1',
    JSON.stringify([
      {
        id: 'dup-id',
        name: 'A'.repeat(240),
        subtitle: 'B'.repeat(280),
        category: 'hydration',
        color: 'orange',
        value: 5,
        step: 500_000,
        goal: 9_999_999_999,
        unit: 'X'.repeat(64),
        actionLabel: 'L'.repeat(90),
        multiStep: false,
        createdAt: 1000,
        updatedAt: 1000,
      },
      {
        id: 'dup-id',
        name: 'Duplicate Should Be Skipped',
        subtitle: '',
        category: 'fitness',
        value: 99,
        step: 1,
        goal: 10,
        unit: 'reps',
        multiStep: false,
        createdAt: 2000,
        updatedAt: 2000,
      },
    ]),
  );

  const loaded = loadCounters();
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].id, 'dup-id');
  assert.equal(loaded[0].name.length, 160);
  assert.equal(loaded[0].subtitle.length, 200);
  assert.equal(loaded[0].unit.length, 32);
  assert.equal(loaded[0].actionLabel?.length, 48);
  assert.equal(loaded[0].step, 100_000);
  assert.equal(loaded[0].goal, 1_000_000_000);
  assert.equal(loaded[0].color, 'orange');
});

test('triggerHaptic only invokes navigator.vibrate when hapticFeedback is enabled', () => {
  const calls: Array<number | number[]> = [];
  const originalNavigator = globalThis.navigator;

  Object.defineProperty(globalThis, 'navigator', {
    value: {
      vibrate: (pattern: number | number[]) => {
        calls.push(pattern);
        return true;
      },
    },
    configurable: true,
    writable: true,
  });

  try {
    triggerHaptic(false, 25);
    assert.equal(calls.length, 0);

    triggerHaptic(true, 25);
    triggerHaptic(true, [20, 30]);
    assert.deepEqual(calls, [25, [20, 30]]);
  } finally {
    Object.defineProperty(globalThis, 'navigator', {
      value: originalNavigator,
      configurable: true,
      writable: true,
    });
  }
});

test('sessionStorage persists modal draft and active counter selection, and clears both on full wipe', () => {
  installMemoryLocalStorage();

  assert.equal(loadModalDraft(), null);
  assert.equal(loadSelectedCounterId(), null);

  saveModalDraft({
    name: 'Sessioni Studio',
    subtitle: 'Pomodoro 25m',
    category: 'reading',
    step: 2,
    goalInput: '10',
    unit: 'blocchi',
    multiStep: true,
  });
  saveSelectedCounterId('seed-reading');

  assert.deepEqual(loadModalDraft(), {
    name: 'Sessioni Studio',
    subtitle: 'Pomodoro 25m',
    category: 'reading',
    step: 2,
    goalInput: '10',
    unit: 'blocchi',
    multiStep: true,
  });
  assert.equal(loadSelectedCounterId(), 'seed-reading');

  clearAllLocalData();
  assert.equal(loadModalDraft(), null);
  assert.equal(loadSelectedCounterId(), null);

  // Explicit clearModalDraft also removes draft independently
  saveModalDraft({
    name: 'Test',
    subtitle: '',
    category: 'custom',
    step: 1,
    goalInput: '',
    unit: '',
    multiStep: false,
  });
  clearModalDraft();
  assert.equal(loadModalDraft(), null);
});

