import test from 'node:test';
import assert from 'node:assert/strict';
import type { AppSettings, Counter, CounterDraft } from '../types/cadence';
import {
  BACKUP_PBKDF2_ITERATIONS,
  MAX_BACKUP_BYTES,
  MAX_BACKUP_COUNTERS,
  MAX_COUNTER_GOAL,
  MAX_COUNTER_STEP,
  adjustCounterValue,
  createCounterFromDraft,
  decryptBackup,
  encryptBackup,
  filterCounters,
  formatCounterDigits,
  formatGoalDigits,
  getCounterProgress,
  getDisplaySubtitle,
  getOverallCompletion,
  inspectBackupEnvelope,
  nextSortMode,
  resetAllCounters,
  resetCounterValue,
  sortCounters,
  updateCounterFromDraft,
  validateCounterDraft,
} from '../utils/counterLogic';

const baseCounters: Counter[] = [
  {
    id: 'c-hydration',
    name: 'Bicchieri d’acqua',
    subtitle: '250ml • Obiettivo: 8',
    category: 'hydration',
    value: 7,
    goal: 8,
    step: 1,
    unit: 'bicchiere',
    actionLabel: '+1 BICCHIERE',
    multiStep: false,
    createdAt: 100,
    updatedAt: 100,
  },
  {
    id: 'c-reading',
    name: 'Pagine lette oggi',
    subtitle: 'Capitolo 4 • Sessione attiva',
    category: 'reading',
    value: 42,
    goal: 65,
    step: 5,
    unit: 'pag',
    multiStep: true,
    createdAt: 200,
    updatedAt: 200,
  },
  {
    id: 'c-fitness',
    name: 'Ripetizioni Flessioni',
    subtitle: 'Set rapido (+5 reps)',
    category: 'fitness',
    value: 65,
    goal: 87,
    step: 5,
    unit: 'reps',
    actionLabel: '+5 REPS',
    multiStep: false,
    createdAt: 300,
    updatedAt: 300,
  },
  {
    id: 'c-mindfulness',
    name: 'Ànima Zen',
    subtitle: 'Sessione mattutina',
    category: 'mindfulness',
    value: 18,
    goal: 36,
    step: 1,
    unit: 'min',
    multiStep: false,
    createdAt: 400,
    updatedAt: 400,
  },
];

const baseSettings: AppSettings = {
  theme: 'dark',
  language: 'it',
  volumeKeys: true,
  gestureSwipe: true,
  hapticFeedback: true,
};

test('formatCounterDigits applies 2-digit padding for inline goals < 100 and 3-digit padding otherwise', () => {
  assert.equal(formatCounterDigits(7, 8, true), '07');
  assert.equal(formatCounterDigits(0, 8, true), '00');
  assert.equal(formatCounterDigits(99, 99, true), '99');
  assert.equal(formatCounterDigits(100, 99, true), '100');
  assert.equal(formatCounterDigits(42, 65, false), '042');
  assert.equal(formatCounterDigits(65, 87, false), '065');
  assert.equal(formatCounterDigits(18, 36, false), '018');
  assert.equal(formatCounterDigits(5, null, false), '005');
  assert.equal(formatCounterDigits(1234, 100, false), '1234');
  assert.equal(formatCounterDigits(-12, 8, true), '00');
  assert.equal(formatCounterDigits(4.9, 8, true), '04');
});

test('formatGoalDigits pads goals under 100 and clamps invalid low goals to 01', () => {
  assert.equal(formatGoalDigits(8), '08');
  assert.equal(formatGoalDigits(99), '99');
  assert.equal(formatGoalDigits(100), '100');
  assert.equal(formatGoalDigits(0), '01');
  assert.equal(formatGoalDigits(-5), '01');
});

test('getCounterProgress handles goal-based, exceeded, zero, and open-ended counters', () => {
  assert.equal(getCounterProgress(baseCounters[0]), 87.5);
  assert.equal(getCounterProgress({ ...baseCounters[0], value: 8 }), 100);
  assert.equal(getCounterProgress({ ...baseCounters[0], value: 25 }), 100);
  assert.equal(getCounterProgress({ ...baseCounters[0], value: 0 }), 0);

  const openZero: Counter = { ...baseCounters[1], goal: null, value: 0, step: 5 };
  assert.equal(getCounterProgress(openZero), 0);

  const openPositive: Counter = { ...baseCounters[1], goal: null, value: 25, step: 5 };
  assert.equal(getCounterProgress(openPositive), 50);
});

test('getOverallCompletion returns 0 for empty list and rounded average otherwise', () => {
  assert.equal(getOverallCompletion([]), 0);
  assert.equal(getOverallCompletion([{ ...baseCounters[0], value: 8 }]), 100);
  const avg = getOverallCompletion(baseCounters);
  // (87.5 + 64.6 + 74.7 + 50) / 4 = 69.2 -> 69
  assert.equal(avg, 69);
});

test('adjustCounterValue handles rapid consecutive increments, decrements, zero clamp, and immutability', () => {
  let current = { ...baseCounters[0], value: 0 };
  for (let i = 0; i < 50; i += 1) {
    current = adjustCounterValue(current, 3, 1000 + i);
  }
  assert.equal(current.value, 150);
  assert.equal(current.updatedAt, 1049);

  // Decrement / undo delta
  const undone = adjustCounterValue(current, -3, 2000);
  assert.equal(undone.value, 147);
  assert.equal(current.value, 150); // original not mutated

  // Clamp at zero
  const clamped = adjustCounterValue(undone, -500, 2001);
  assert.equal(clamped.value, 0);
});

test('resetCounterValue and resetAllCounters clear values while preserving metadata', () => {
  const resetSingle = resetCounterValue(baseCounters[1], 5000);
  assert.equal(resetSingle.value, 0);
  assert.equal(resetSingle.name, 'Pagine lette oggi');
  assert.equal(resetSingle.goal, 65);
  assert.equal(resetSingle.updatedAt, 5000);
  assert.equal(baseCounters[1].value, 42);

  const allReset = resetAllCounters(baseCounters, 6000);
  assert.equal(allReset.length, baseCounters.length);
  assert.ok(allReset.every((c) => c.value === 0 && c.updatedAt === 6000));
});

test('filterCounters supports category filtering and incomplete-only filtering', () => {
  assert.equal(filterCounters(baseCounters, 'all').length, 4);
  assert.equal(filterCounters(baseCounters, 'fitness').length, 1);
  assert.equal(filterCounters(baseCounters, 'custom').length, 0);

  const mixedCompletion: Counter[] = [
    { ...baseCounters[0], value: 8 }, // 100%
    { ...baseCounters[1], value: 80 }, // >100%
    baseCounters[2], // 74.7%
  ];
  const incomplete = filterCounters(mixedCompletion, 'all', true);
  assert.equal(incomplete.length, 1);
  assert.equal(incomplete[0].id, 'c-fitness');
});

test('sortCounters sorts deterministically without mutating input array', () => {
  const snapshotIds = baseCounters.map((c) => c.id);

  const byProgress = sortCounters(baseCounters, 'progress');
  assert.equal(byProgress[0].id, 'c-hydration'); // 87.5%
  assert.equal(byProgress[byProgress.length - 1].id, 'c-mindfulness'); // 50%

  const byValue = sortCounters(baseCounters, 'value');
  assert.equal(byValue[0].id, 'c-fitness'); // 65
  assert.equal(byValue[byValue.length - 1].id, 'c-hydration'); // 7

  const byName = sortCounters(baseCounters, 'name');
  assert.equal(byName[0].id, 'c-mindfulness'); // "Ànima Zen" sorts before "Bicchieri..." in Italian locale

  const manual = sortCounters(baseCounters, 'manual');
  assert.deepEqual(
    manual.map((c) => c.id),
    snapshotIds,
  );
  // Input array must remain untouched
  assert.deepEqual(
    baseCounters.map((c) => c.id),
    snapshotIds,
  );
});

test('nextSortMode cycles cleanly through all four modes', () => {
  assert.equal(nextSortMode('manual'), 'progress');
  assert.equal(nextSortMode('progress'), 'name');
  assert.equal(nextSortMode('name'), 'value');
  assert.equal(nextSortMode('value'), 'manual');
});

test('validateCounterDraft rejects empty names, non-positive steps, and invalid goals', () => {
  const validDraft: CounterDraft = {
    name: 'Espresso',
    subtitle: '',
    category: 'custom',
    step: 1,
    goal: 4,
    unit: 'tazze',
    multiStep: false,
  };

  assert.deepEqual(validateCounterDraft(validDraft), { valid: true });
  assert.deepEqual(validateCounterDraft({ ...validDraft, goal: null }), { valid: true });
  assert.deepEqual(validateCounterDraft({ ...validDraft, name: '   ' }), {
    valid: false,
    errorKey: 'nameRequired',
  });
  assert.deepEqual(validateCounterDraft({ ...validDraft, step: 0 }), {
    valid: false,
    errorKey: 'stepInvalid',
  });
  assert.deepEqual(validateCounterDraft({ ...validDraft, step: Number.NaN }), {
    valid: false,
    errorKey: 'stepInvalid',
  });
  assert.deepEqual(validateCounterDraft({ ...validDraft, goal: 0 }), {
    valid: false,
    errorKey: 'goalInvalid',
  });
  assert.deepEqual(validateCounterDraft({ ...validDraft, goal: -3 }), {
    valid: false,
    errorKey: 'goalInvalid',
  });
  assert.deepEqual(validateCounterDraft({ ...validDraft, goal: Number.POSITIVE_INFINITY }), {
    valid: false,
    errorKey: 'goalInvalid',
  });
  assert.deepEqual(validateCounterDraft({ ...validDraft, step: 2.5 }), {
    valid: false,
    errorKey: 'stepInvalid',
  });
  assert.deepEqual(validateCounterDraft({ ...validDraft, goal: 1.5 }), {
    valid: false,
    errorKey: 'goalInvalid',
  });
  assert.deepEqual(validateCounterDraft({ ...validDraft, step: MAX_COUNTER_STEP + 1 }), {
    valid: false,
    errorKey: 'stepInvalid',
  });
  assert.deepEqual(validateCounterDraft({ ...validDraft, goal: MAX_COUNTER_GOAL + 1 }), {
    valid: false,
    errorKey: 'goalInvalid',
  });
  assert.deepEqual(
    validateCounterDraft({ ...validDraft, step: MAX_COUNTER_STEP, goal: MAX_COUNTER_GOAL }),
    { valid: true },
  );
});

test('createCounterFromDraft and updateCounterFromDraft sanitize fields and preserve value on edit', () => {
  const created = createCounterFromDraft(
    {
      name: '  Serie Palestra  ',
      subtitle: '   ',
      category: 'fitness',
      step: 5,
      goal: 50,
      unit: ' reps ',
      multiStep: false,
    },
    'new-id',
    1000,
  );

  assert.equal(created.id, 'new-id');
  assert.equal(created.name, 'Serie Palestra');
  assert.equal(created.unit, 'reps');
  assert.equal(created.subtitle, 'Obiettivo: 50 reps');
  assert.equal(created.value, 0);

  const incremented = adjustCounterValue(created, 15, 1100);
  const updated = updateCounterFromDraft(
    { ...incremented, actionLabel: 'OLD LABEL' },
    {
      name: 'Serie Piegamenti',
      subtitle: 'Routine serale',
      category: 'fitness',
      step: 10,
      goal: null,
      unit: 'reps',
      multiStep: true,
    },
    1200,
  );

  assert.equal(updated.value, 15);
  assert.equal(updated.name, 'Serie Piegamenti');
  assert.equal(updated.subtitle, 'Routine serale');
  assert.equal(updated.step, 10);
  assert.equal(updated.goal, null);
  assert.equal(updated.multiStep, true);
  assert.equal(updated.actionLabel, undefined);
  assert.equal(updated.updatedAt, 1200);

  // English localized fallback subtitles
  const englishWithGoal = createCounterFromDraft(
    {
      name: 'Water Intake',
      subtitle: '',
      category: 'hydration',
      step: 1,
      goal: 8,
      unit: 'cups',
      multiStep: false,
    },
    'en-goal-id',
    1300,
    'en',
  );
  assert.equal(englishWithGoal.subtitle, 'Goal: 8 cups');

  const englishOpen = createCounterFromDraft(
    {
      name: 'Push-ups',
      subtitle: '',
      category: 'fitness',
      step: 10,
      goal: null,
      unit: 'reps',
      multiStep: false,
    },
    'en-open-id',
    1400,
    'en',
  );
  assert.equal(englishOpen.subtitle, '');

  const italianOpen = createCounterFromDraft(
    {
      name: 'Caffè',
      subtitle: '',
      category: 'custom',
      step: 1,
      goal: null,
      unit: '',
      multiStep: false,
    },
    'it-open-id',
    1500,
    'it',
  );
  assert.equal(italianOpen.subtitle, '');

  assert.equal(getDisplaySubtitle('Passo: +1'), '');
  assert.equal(getDisplaySubtitle('Passo: +5 reps'), '');
  assert.equal(getDisplaySubtitle('Step: +10 reps'), '');
  assert.equal(getDisplaySubtitle('   '), '');
  assert.equal(getDisplaySubtitle('Set rapido (+5 reps)'), 'Set rapido (+5 reps)');
  assert.equal(getDisplaySubtitle('250ml • Obiettivo: 8'), '250ml • Obiettivo: 8');
});

test('AES-256-GCM backup encryption preserves Unicode data, uses unique salt/IV, and rejects wrong passwords or tampering', async () => {
  const unicodeCounters: Counter[] = [
    ...baseCounters,
    {
      id: 'c-unicode',
      name: 'Caffè & Tè ☕ "Speciale", riga\nnuova',
      subtitle: '=SUM(A1:A2) + note',
      category: 'custom',
      color: 'amber',
      value: 3,
      goal: 5,
      step: 1,
      unit: 'tazze',
      multiStep: false,
      createdAt: 500,
      updatedAt: 500,
    },
  ];

  const password = 'CadenceSecret#2026';
  const serialized1 = await encryptBackup(
    unicodeCounters,
    baseSettings,
    password,
    '2026-11-26T09:00:00.000Z',
  );
  const serialized2 = await encryptBackup(
    unicodeCounters,
    baseSettings,
    password,
    '2026-11-26T09:00:00.000Z',
  );

  // Envelope metadata and random salt/IV uniqueness
  const env1 = inspectBackupEnvelope(serialized1);
  const env2 = inspectBackupEnvelope(serialized2);
  assert.equal(env1.version, 2);
  assert.equal(env1.algorithm, 'AES-GCM');
  assert.equal(env1.kdf, 'PBKDF2-SHA256');
  assert.equal(env1.iterations, BACKUP_PBKDF2_ITERATIONS);
  assert.notEqual(env1.salt, env2.salt);
  assert.notEqual(env1.iv, env2.iv);
  assert.notEqual(env1.ciphertext, env2.ciphertext);
  // Plaintext counter names must never appear in ciphertext
  assert.equal(serialized1.includes('Bicchieri'), false);

  // Successful decryption with matching password
  const restored = await decryptBackup(serialized1, password);
  assert.deepEqual(restored.counters, unicodeCounters);
  assert.deepEqual(restored.settings, baseSettings);

  // Empty counters backup roundtrip
  const emptyBackup = await encryptBackup(
    [],
    { ...baseSettings, theme: 'light', language: 'en' },
    password,
  );
  const restoredEmpty = await decryptBackup(emptyBackup, password);
  assert.deepEqual(restoredEmpty.counters, []);
  assert.equal(restoredEmpty.settings.theme, 'light');
  assert.equal(restoredEmpty.settings.language, 'en');

  // Password validation on encryption
  await assert.rejects(() => encryptBackup(baseCounters, baseSettings, ''), /PASSWORD_REQUIRED/);
  await assert.rejects(() => encryptBackup(baseCounters, baseSettings, '12345'), /PASSWORD_TOO_SHORT/);

  // Wrong password rejected via AES-GCM auth tag verification
  await assert.rejects(() => decryptBackup(serialized1, 'WrongPassword!'), /WRONG_PASSWORD/);
  await assert.rejects(() => decryptBackup(serialized1, ''), /PASSWORD_REQUIRED/);

  // Tampered ciphertext rejected via AES-GCM auth tag verification
  const tamperedObj = JSON.parse(serialized1);
  const flippedChar = tamperedObj.ciphertext[0] === 'A' ? 'B' : 'A';
  tamperedObj.ciphertext = flippedChar + tamperedObj.ciphertext.slice(1);
  await assert.rejects(() => decryptBackup(JSON.stringify(tamperedObj), password), /WRONG_PASSWORD/);

  // Invalid JSON / oversized / invalid envelope / invalid iteration bounds
  assert.throws(() => inspectBackupEnvelope('{not-json'), /INVALID_JSON/);
  assert.throws(() => inspectBackupEnvelope('x'.repeat(MAX_BACKUP_BYTES + 1)), /BACKUP_TOO_LARGE/);
  assert.throws(
    () => inspectBackupEnvelope(JSON.stringify({ app: 'cadence-counter', version: 1 })),
    /INVALID_ENVELOPE/,
  );
  const lowIter = { ...JSON.parse(serialized1), iterations: 10 };
  assert.throws(() => inspectBackupEnvelope(JSON.stringify(lowIter)), /INVALID_ENVELOPE/);
});

test('decryptBackup enforces schema limits, rejects duplicate IDs, and sanitizes untrusted fields', async () => {
  const password = 'SchemaCheck#2026';

  // Duplicate counter IDs are rejected
  const duplicateBackup = await encryptBackup(
    [baseCounters[0], { ...baseCounters[1], id: baseCounters[0].id }],
    baseSettings,
    password,
  );
  await assert.rejects(() => decryptBackup(duplicateBackup, password), /INVALID_SCHEMA/);

  // Exceeding MAX_BACKUP_COUNTERS is rejected
  const tooManyCounters: Counter[] = Array.from({ length: MAX_BACKUP_COUNTERS + 1 }, (_, idx) => ({
    ...baseCounters[0],
    id: `c-${idx}`,
  }));
  const tooManyBackup = await encryptBackup(tooManyCounters, baseSettings, password);
  await assert.rejects(() => decryptBackup(tooManyBackup, password), /INVALID_SCHEMA/);

  // Malformed counter entry (step: 0) is rejected
  const invalidCounterBackup = await encryptBackup(
    [{ ...baseCounters[0], step: 0 }],
    baseSettings,
    password,
  );
  await assert.rejects(() => decryptBackup(invalidCounterBackup, password), /INVALID_SCHEMA/);

  // Unknown category, unexpected properties, and invalid settings enum values are safely sanitized
  const untrustedCounter = {
    ...baseCounters[0],
    category: 'injected-category',
    color: 'not-a-color',
    __extraProp: 'should-be-dropped',
  } as unknown as Counter;
  const untrustedSettings = {
    theme: 'invalid-theme',
    language: 'de',
    volumeKeys: 'yes',
    gestureSwipe: false,
    hapticFeedback: false,
  } as unknown as AppSettings;

  const sanitizedBackup = await encryptBackup([untrustedCounter], untrustedSettings, password);
  const restored = await decryptBackup(sanitizedBackup, password);

  assert.equal(restored.counters[0].category, 'custom');
  assert.equal(restored.counters[0].color, undefined);
  assert.equal('__extraProp' in restored.counters[0], false);
  assert.deepEqual(restored.settings, {
    theme: 'dark',
    language: 'it',
    volumeKeys: true,
    gestureSwipe: false,
    hapticFeedback: false,
  });
});

test('createCounterFromDraft and updateCounterFromDraft clamp oversized fields so counters always roundtrip through encrypted backup', async () => {
  const oversizedDraft: CounterDraft = {
    name: 'N'.repeat(250),
    subtitle: 'S'.repeat(300),
    category: 'custom',
    color: 'fuchsia',
    step: MAX_COUNTER_STEP + 999,
    goal: MAX_COUNTER_GOAL + 999,
    unit: 'U'.repeat(80),
    multiStep: false,
  };

  const created = createCounterFromDraft(oversizedDraft, 'clamped-id', 2000);
  assert.equal(created.name.length, 160);
  assert.equal(created.subtitle.length, 200);
  assert.equal(created.unit.length, 32);
  assert.equal(created.step, MAX_COUNTER_STEP);
  assert.equal(created.goal, MAX_COUNTER_GOAL);

  const updated = updateCounterFromDraft(created, oversizedDraft, 2500);
  assert.equal(updated.name.length, 160);
  assert.equal(updated.subtitle.length, 200);
  assert.equal(updated.unit.length, 32);
  assert.equal(updated.step, MAX_COUNTER_STEP);
  assert.equal(updated.goal, MAX_COUNTER_GOAL);

  const encrypted = await encryptBackup([updated], baseSettings, 'ClampRoundtrip#2026');
  const restored = await decryptBackup(encrypted, 'ClampRoundtrip#2026');
  assert.deepEqual(restored.counters, [updated]);
});


