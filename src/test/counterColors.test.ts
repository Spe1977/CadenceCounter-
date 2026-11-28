import test from 'node:test';
import assert from 'node:assert/strict';
import type { CounterCategory, CounterColor } from '../types/cadence';
import {
  COUNTER_COLORS,
  COUNTER_COLOR_THEMES,
  DEFAULT_CATEGORY_COLORS,
  getDefaultColorForCategory,
  isValidCounterColor,
  resolveCounterColor,
  type CounterColorTheme,
} from '../utils/counterColors';
import { getTranslations } from '../utils/i18n';

const THEME_KEYS: Array<keyof CounterColorTheme> = [
  'cardBorder',
  'selectedRing',
  'dot',
  'label',
  'digits',
  'bar',
  'primaryBtn',
  'multiHighlight',
  'swatchDot',
  'swatchActive',
];

const CATEGORIES: CounterCategory[] = [
  'hydration',
  'reading',
  'fitness',
  'mindfulness',
  'custom',
];

test('COUNTER_COLORS exposes 8 dual-theme color palettes with light and dark tokens for every slot', () => {
  assert.equal(COUNTER_COLORS.length, 8);

  for (const color of COUNTER_COLORS) {
    const theme = COUNTER_COLOR_THEMES[color];
    assert.ok(theme, `Missing theme definition for ${color}`);

    for (const key of THEME_KEYS) {
      const classes = theme[key];
      assert.equal(typeof classes, 'string');
      assert.ok(classes.trim().length > 0, `${color}.${key} must be non-empty`);
      assert.ok(
        classes.includes('dark:'),
        `${color}.${key} must include explicit dark: theme classes for dual-theme visibility`,
      );
    }
  }
});

test('isValidCounterColor accepts all 8 palette IDs and rejects invalid or non-string values', () => {
  for (const color of COUNTER_COLORS) {
    assert.equal(isValidCounterColor(color), true);
  }
  assert.equal(isValidCounterColor(''), false);
  assert.equal(isValidCounterColor('neon-pink'), false);
  assert.equal(isValidCounterColor('CYAN'), false);
  assert.equal(isValidCounterColor(null), false);
  assert.equal(isValidCounterColor(undefined), false);
  assert.equal(isValidCounterColor(42), false);
});

test('getDefaultColorForCategory and resolveCounterColor map categories and respect valid custom overrides', () => {
  for (const category of CATEGORIES) {
    const defaultColor = getDefaultColorForCategory(category);
    assert.equal(defaultColor, DEFAULT_CATEGORY_COLORS[category]);
    assert.equal(isValidCounterColor(defaultColor), true);
    assert.equal(resolveCounterColor({ category, color: undefined }), defaultColor);
  }

  // Explicit valid color overrides category default
  assert.equal(resolveCounterColor({ category: 'hydration', color: 'rose' }), 'rose');
  assert.equal(resolveCounterColor({ category: 'fitness', color: 'amber' }), 'amber');

  // Invalid color falls back to category default safely
  assert.equal(
    resolveCounterColor({
      category: 'mindfulness',
      color: 'invalid-color' as unknown as CounterColor,
    }),
    'purple',
  );
  assert.equal(
    getDefaultColorForCategory('unknown' as unknown as CounterCategory),
    'cyan',
  );
});

test('IT and EN translations define non-empty labels for every color in COUNTER_COLORS', () => {
  const itColors = getTranslations('it').colors;
  const enColors = getTranslations('en').colors;

  for (const color of COUNTER_COLORS) {
    assert.equal(typeof itColors[color], 'string');
    assert.ok(itColors[color].trim().length > 0, `Missing IT label for color ${color}`);
    assert.equal(typeof enColors[color], 'string');
    assert.ok(enColors[color].trim().length > 0, `Missing EN label for color ${color}`);
  }
});
