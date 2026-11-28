import test from 'node:test';
import assert from 'node:assert/strict';
import { getTranslations } from '../utils/i18n';

test('IT and EN translation dictionaries have identical top-level and nested keys', () => {
  const it = getTranslations('it');
  const en = getTranslations('en');

  const itKeys = Object.keys(it).sort();
  const enKeys = Object.keys(en).sort();
  assert.deepEqual(itKeys, enKeys, 'Top-level localization keys must match between IT and EN');

  assert.deepEqual(
    Object.keys(it.categories).sort(),
    Object.keys(en.categories).sort(),
    'Category keys must match between IT and EN',
  );

  assert.deepEqual(
    Object.keys(it.sortLabels).sort(),
    Object.keys(en.sortLabels).sort(),
    'Sort label keys must match between IT and EN',
  );
});

test('all string translations in IT and EN are non-empty and match value types', () => {
  const it = getTranslations('it') as unknown as Record<string, unknown>;
  const en = getTranslations('en') as unknown as Record<string, unknown>;

  for (const key of Object.keys(it)) {
    const itVal = it[key];
    const enVal = en[key];
    assert.equal(typeof itVal, typeof enVal, `Mismatched type for key "${key}"`);

    if (typeof itVal === 'string' && typeof enVal === 'string') {
      assert.ok(itVal.trim().length > 0, `Empty IT string for key "${key}"`);
      assert.ok(enVal.trim().length > 0, `Empty EN string for key "${key}"`);
    } else if (typeof itVal === 'object' && itVal !== null && typeof enVal === 'object' && enVal !== null) {
      for (const nestedKey of Object.keys(itVal as Record<string, string>)) {
        const nestedIt = (itVal as Record<string, string>)[nestedKey];
        const nestedEn = (enVal as Record<string, string>)[nestedKey];
        assert.ok(nestedIt.trim().length > 0, `Empty IT nested string "${key}.${nestedKey}"`);
        assert.ok(nestedEn.trim().length > 0, `Empty EN nested string "${key}.${nestedKey}"`);
      }
    }
  }
});

test('parameterized translation formatters interpolate counts and labels cleanly in both locales', () => {
  for (const lang of ['it', 'en'] as const) {
    const t = getTranslations(lang);

    assert.ok(t.activeCountLabel(0).includes('0'));
    assert.ok(t.activeCountLabel(1).includes('1'));
    assert.ok(t.activeCountLabel(4).includes('4'));
    assert.ok(t.completedLabel(88).includes('88%'));
    assert.ok(t.allCategory(4).includes('(4)'));
    assert.ok(t.counterOptionsAria('Water').includes('Water'));
    assert.ok(t.decreaseAria('Water').includes('Water'));
    assert.ok(t.increaseByAria('Water', 5).includes('5'));
    assert.ok(t.toastCreated('Water').includes('Water'));
    assert.ok(t.toastUpdated('Water').includes('Water'));
    assert.ok(t.toastReset('Water').includes('Water'));
    assert.ok(t.toastDeleted('Water').includes('Water'));
    assert.ok(t.toastBackupRestored(3).includes('3'));
    assert.ok(t.toastSortChanged('Progress').includes('Progress'));
  }

  // Verify IT and EN produce distinct localized headings
  assert.notEqual(getTranslations('it').activeCountersTitle, getTranslations('en').activeCountersTitle);
  assert.notEqual(getTranslations('it').settingsTitle, getTranslations('en').settingsTitle);
  assert.notEqual(getTranslations('it').standbyTitle, getTranslations('en').standbyTitle);
});
