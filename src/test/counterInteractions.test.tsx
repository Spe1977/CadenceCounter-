import './domHarness';
import test from 'node:test';
import assert from 'node:assert/strict';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';
import { dispatchPointer, setupDomTest } from './domHarness';

test('standard and multi-step counter cards handle rapid taps, decrements, and GPU scaleX progress bar', async () => {
  const ctx = setupDomTest();
  try {
    render(<App />);

    // Standard hydration counter starts at 07 / 08 (88%)
    const hydrationValue = screen.getByTestId('counter-value-seed-hydration');
    assert.equal(hydrationValue.textContent, '07');

    const hydrationCard = screen.getByTestId('counter-card-seed-hydration');
    const progressBar = within(hydrationCard).getByRole('progressbar');
    assert.equal(progressBar.getAttribute('aria-valuenow'), '88');
    const fillBar = progressBar.firstElementChild as HTMLElement;
    assert.equal(fillBar.style.transform, 'scaleX(0.875)');

    // 15 rapid consecutive increments (07 -> 22, zero lost clicks)
    const plusHydration = screen.getByRole('button', { name: 'Aumenta Bicchieri d’acqua di 1' });
    for (let i = 0; i < 15; i += 1) {
      fireEvent.click(plusHydration);
    }
    assert.equal(hydrationValue.textContent, '22');
    assert.equal(progressBar.getAttribute('aria-valuenow'), '100');
    assert.equal(fillBar.style.transform, 'scaleX(1)');

    // Decrement works cleanly (22 -> 21)
    const minusHydration = screen.getByRole('button', { name: 'Diminuisci Bicchieri d’acqua' });
    fireEvent.click(minusHydration);
    assert.equal(hydrationValue.textContent, '21');

    // Multi-step reading card (-1, +1, +5, +10) starts at 042
    const readingValue = screen.getByTestId('counter-value-seed-reading');
    assert.equal(readingValue.textContent, '042');

    fireEvent.click(screen.getByRole('button', { name: 'Diminuisci Pagine lette oggi' }));
    assert.equal(readingValue.textContent, '041');

    fireEvent.click(screen.getByRole('button', { name: 'Aumenta Pagine lette oggi di 1' }));
    assert.equal(readingValue.textContent, '042');

    fireEvent.click(screen.getByRole('button', { name: 'Aumenta Pagine lette oggi di 5' }));
    assert.equal(readingValue.textContent, '047');

    fireEvent.click(screen.getByRole('button', { name: 'Aumenta Pagine lette oggi di 10' }));
    assert.equal(readingValue.textContent, '057');
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('contextual 3-dot menu supports outside-click/Escape close, reset, edit, and delete actions', async () => {
  const ctx = setupDomTest();
  try {
    render(<App />);

    const optionsBtn = screen.getByRole('button', {
      name: 'Opzioni contatore Bicchieri d’acqua',
    });

    // Open menu and close via Escape
    fireEvent.click(optionsBtn);
    assert.ok(screen.getByRole('menu'));
    fireEvent.keyDown(document, { key: 'Escape' });
    assert.equal(screen.queryByRole('menu'), null);

    // Open menu and close via outside click
    fireEvent.click(optionsBtn);
    assert.ok(screen.getByRole('menu'));
    fireEvent.mouseDown(document.body);
    assert.equal(screen.queryByRole('menu'), null);

    // Reset counter via menu
    fireEvent.click(optionsBtn);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Azzera Contatore' }));
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '00');
    assert.ok(screen.getByRole('status').textContent?.includes('azzerato'));

    // Edit counter via menu -> opens lazy CounterSheetModal prefilled
    fireEvent.click(optionsBtn);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Modifica Dettagli' }));
    const dialog = await screen.findByRole('dialog');
    const nameInput = within(dialog).getByLabelText(/ETICHETTA/i) as HTMLInputElement;
    assert.equal(nameInput.value, 'Bicchieri d’acqua');
    fireEvent.change(nameInput, { target: { value: 'Acqua Naturale' } });
    fireEvent.submit(within(dialog).getByRole('button', { name: /Salva Modifiche/i }).closest('form')!);
    assert.equal(screen.queryByRole('dialog'), null);
    assert.ok(screen.getByText('Acqua Naturale'));

    // Delete counter via menu
    const renamedOptionsBtn = screen.getByRole('button', {
      name: 'Opzioni contatore Acqua Naturale',
    });
    fireEvent.click(renamedOptionsBtn);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Elimina Contatore' }));
    assert.equal(screen.queryByTestId('counter-card-seed-hydration'), null);
    assert.ok(screen.getByRole('status').textContent?.includes('eliminato'));
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('category filters, incomplete filter empty-state recovery, and sort mode cycling work end-to-end', () => {
  const ctx = setupDomTest();
  try {
    render(<App />);

    // Filter to Fitness only
    fireEvent.click(screen.getByRole('button', { name: 'Fitness' }));
    assert.equal(screen.getAllByRole('article').length, 1);
    assert.ok(screen.getByTestId('counter-card-seed-fitness'));

    // Switch back to All
    fireEvent.click(screen.getByRole('button', { name: 'Tutti (4)' }));
    assert.equal(screen.getAllByRole('article').length, 4);

    // Complete Hydration counter (07 -> 08 = 100%) then filter Hydration + Incomplete -> empty filter state
    fireEvent.click(screen.getByRole('button', { name: 'Aumenta Bicchieri d’acqua di 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Idratazione' }));
    fireEvent.click(screen.getByRole('button', { name: 'Filtra solo incompleti' }));

    assert.equal(screen.queryAllByRole('article').length, 0);
    assert.ok(screen.getByText(/Nessun contatore corrisponde/i));

    // Clicking Mostra tutti brings back all 4 counters
    fireEvent.click(screen.getByRole('button', { name: 'Mostra tutti' }));
    assert.equal(screen.getAllByRole('article').length, 4);

    // Cycle sort: manual -> progress -> name -> value -> manual
    const sortBtn = screen.getByRole('button', { name: 'Ordina contatori' });
    fireEvent.click(sortBtn); // progress
    assert.ok(screen.getByRole('status').textContent?.includes('Progresso'));

    fireEvent.click(sortBtn); // name
    assert.ok(screen.getByRole('status').textContent?.includes('Nome A-Z'));
    const cardsByName = screen.getAllByRole('article');
    assert.equal(cardsByName[0].getAttribute('data-testid'), 'counter-card-seed-hydration');

    fireEvent.click(sortBtn); // value
    assert.ok(screen.getByRole('status').textContent?.includes('Valore'));
    const cardsByValue = screen.getAllByRole('article');
    assert.equal(cardsByValue[0].getAttribute('data-testid'), 'counter-card-seed-fitness'); // 65
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('horizontal swipe gesture increments/decrements while blocking edge-back zones, vertical scroll, and disabled mode', async () => {
  const ctx = setupDomTest({ innerWidth: 390 });
  try {
    render(<App />);
    const card = screen.getByTestId('counter-card-seed-fitness');
    const valueEl = screen.getByTestId('counter-value-seed-fitness');
    assert.equal(valueEl.textContent, '065'); // step = 5

    // 1. Valid horizontal right swipe -> +5 (065 -> 070)
    act(() => {
      dispatchPointer(card, 'pointerdown', { clientX: 100, clientY: 200, pointerId: 1 });
      dispatchPointer(card, 'pointerup', { clientX: 200, clientY: 206, pointerId: 1 });
    });
    assert.equal(valueEl.textContent, '070');

    // 2. Valid horizontal left swipe -> -5 (070 -> 065)
    act(() => {
      dispatchPointer(card, 'pointerdown', { clientX: 220, clientY: 200, pointerId: 2 });
      dispatchPointer(card, 'pointerup', { clientX: 120, clientY: 194, pointerId: 2 });
    });
    assert.equal(valueEl.textContent, '065');

    // 3. Left edge-back exclusion zone (clientX < 24) -> ignored
    act(() => {
      dispatchPointer(card, 'pointerdown', { clientX: 12, clientY: 200, pointerId: 3 });
      dispatchPointer(card, 'pointerup', { clientX: 150, clientY: 200, pointerId: 3 });
    });
    assert.equal(valueEl.textContent, '065');

    // 4. Right edge-back exclusion zone (clientX > 390 - 24 = 366) -> ignored
    act(() => {
      dispatchPointer(card, 'pointerdown', { clientX: 375, clientY: 200, pointerId: 4 });
      dispatchPointer(card, 'pointerup', { clientX: 220, clientY: 200, pointerId: 4 });
    });
    assert.equal(valueEl.textContent, '065');

    // 5. Vertical-dominant scroll gesture (dy = 60, dx = 70) -> ignored
    act(() => {
      dispatchPointer(card, 'pointerdown', { clientX: 100, clientY: 200, pointerId: 5 });
      dispatchPointer(card, 'pointerup', { clientX: 170, clientY: 260, pointerId: 5 });
    });
    assert.equal(valueEl.textContent, '065');

    // 6. Pointer cancel aborts swipe
    act(() => {
      dispatchPointer(card, 'pointerdown', { clientX: 100, clientY: 200, pointerId: 6 });
      dispatchPointer(card, 'pointercancel', { clientX: 140, clientY: 200, pointerId: 6 });
      dispatchPointer(card, 'pointerup', { clientX: 240, clientY: 200, pointerId: 6 });
    });
    assert.equal(valueEl.textContent, '065');

    // 7. Disable Gesture Swipe in Settings -> swipe must no longer fire
    fireEvent.click(screen.getByRole('button', { name: 'Impostazioni di sistema' }));
    await screen.findByTestId('settings-view');
    fireEvent.click(screen.getByRole('switch', { name: 'Gesture Swipe' }));
    fireEvent.click(screen.getByRole('button', { name: 'Torna indietro' }));

    const cardAfter = screen.getByTestId('counter-card-seed-fitness');
    act(() => {
      dispatchPointer(cardAfter, 'pointerdown', { clientX: 100, clientY: 200, pointerId: 7 });
      dispatchPointer(cardAfter, 'pointerup', { clientX: 240, clientY: 200, pointerId: 7 });
    });
    assert.equal(screen.getByTestId('counter-value-seed-fitness').textContent, '065');
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('hardware volume and arrow shortcuts respect selection, modifiers, open menus/dialogs, and settings toggle', async () => {
  const ctx = setupDomTest();
  try {
    render(<App />);

    // Default selected counter is seed-hydration (07, step=1)
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '07');

    // AudioVolumeUp & ArrowUp & '+' work (including when dispatched directly on window)
    fireEvent.keyDown(window, { key: 'AudioVolumeUp' });
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '08');

    fireEvent.keyDown(window, { key: 'ArrowUp' });
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '09');

    fireEvent.keyDown(window, { key: '+' });
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '10');

    // AudioVolumeDown & '-' decrement
    fireEvent.keyDown(window, { key: 'AudioVolumeDown' });
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '09');

    fireEvent.keyDown(window, { key: '-' });
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '08');

    // Browser modifiers (Ctrl++, Meta+ArrowUp, Alt+-) are strictly ignored
    fireEvent.keyDown(window, { key: '+', ctrlKey: true });
    fireEvent.keyDown(window, { key: 'ArrowUp', metaKey: true });
    fireEvent.keyDown(window, { key: '-', altKey: true });
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '08');

    // Selecting Fitness card routes volume keys (both keyboard and native Android Capacitor events) to Fitness (step=5)
    fireEvent.click(screen.getByTestId('counter-card-seed-fitness'));
    fireEvent.keyDown(window, { key: 'AudioVolumeUp' });
    assert.equal(screen.getByTestId('counter-value-seed-fitness').textContent, '070');

    // Native Android volume key events (Capacitor cap.createEvent direct property format)
    act(() => {
      const volUp = Object.assign(new Event('cadenceVolumeKey'), { direction: 'up' });
      window.dispatchEvent(volUp);
    });
    assert.equal(screen.getByTestId('counter-value-seed-fitness').textContent, '075');

    act(() => {
      const volDown = Object.assign(new Event('cadenceVolumeKey'), { direction: 'down' });
      window.dispatchEvent(volDown);
    });
    assert.equal(screen.getByTestId('counter-value-seed-fitness').textContent, '070');

    // Blocked while contextual 3-dot menu is open
    fireEvent.click(
      screen.getByRole('button', { name: 'Opzioni contatore Ripetizioni Flessioni' }),
    );
    assert.ok(screen.getByRole('menu'));
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    act(() => {
      window.dispatchEvent(Object.assign(new Event('cadenceVolumeKey'), { direction: 'up' }));
    });
    assert.equal(screen.getByTestId('counter-value-seed-fitness').textContent, '070');
    fireEvent.keyDown(document, { key: 'Escape' });

    // Blocked while CounterSheetModal dialog is open
    fireEvent.click(screen.getByRole('button', { name: 'Nuovo contatore' }));
    await screen.findByRole('dialog');
    fireEvent.keyDown(window, { key: 'AudioVolumeUp' });
    act(() => {
      window.dispatchEvent(Object.assign(new Event('cadenceVolumeKey'), { direction: 'up' }));
    });
    assert.equal(screen.getByTestId('counter-value-seed-fitness').textContent, '070');
    fireEvent.keyDown(window, { key: 'Escape' });
    assert.equal(screen.queryByRole('dialog'), null);

    // Disable Tasti Volume Fisici in Settings -> shortcuts stop completely
    fireEvent.click(screen.getByRole('button', { name: 'Impostazioni di sistema' }));
    await screen.findByTestId('settings-view');
    fireEvent.click(screen.getByRole('switch', { name: 'Tasti Volume Fisici' }));
    fireEvent.click(screen.getByRole('button', { name: 'Torna indietro' }));

    fireEvent.keyDown(window, { key: 'AudioVolumeUp' });
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    act(() => {
      window.dispatchEvent(Object.assign(new Event('cadenceVolumeKey'), { direction: 'up' }));
    });
    assert.equal(screen.getByTestId('counter-value-seed-fitness').textContent, '070');
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('deleting selected counter shifts volume-key focus and deleting the last counter enters Standby view', () => {
  const ctx = setupDomTest();
  try {
    render(<App />);

    // Select Reading card (second card) and delete it via its 3-dot menu
    fireEvent.click(screen.getByTestId('counter-card-seed-reading'));
    fireEvent.click(screen.getByRole('button', { name: 'Opzioni contatore Pagine lette oggi' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Elimina Contatore' }));
    assert.equal(screen.queryByTestId('counter-card-seed-reading'), null);

    // Volume key must fall back to the first remaining counter (seed-hydration: 07 -> 08)
    fireEvent.keyDown(window, { key: 'AudioVolumeUp' });
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '08');

    // Delete all remaining counters manually via 3-dot menus -> transitions to Standby view
    const remainingNames = [
      'Bicchieri d’acqua',
      'Ripetizioni Flessioni',
      'Minuti Respirazione Zen',
    ];
    for (const name of remainingNames) {
      fireEvent.click(screen.getByRole('button', { name: `Opzioni contatore ${name}` }));
      fireEvent.click(screen.getByRole('menuitem', { name: 'Elimina Contatore' }));
    }

    assert.ok(screen.getByTestId('standby-view'));
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('swipe ignores gestures starting on action buttons and suppresses follow-up synthetic click', () => {
  const ctx = setupDomTest({ innerWidth: 390 });
  try {
    render(<App />);

    // Start pointerdown on the "+5 REPS" button inside Fitness card -> swipe must NOT fire
    const fitnessCard = screen.getByTestId('counter-card-seed-fitness');
    const fitnessPlusBtn = screen.getByRole('button', {
      name: 'Aumenta Ripetizioni Flessioni di 5',
    });
    const fitnessVal = screen.getByTestId('counter-value-seed-fitness');
    assert.equal(fitnessVal.textContent, '065');

    act(() => {
      dispatchPointer(fitnessPlusBtn, 'pointerdown', { clientX: 120, clientY: 200, pointerId: 1 });
      dispatchPointer(fitnessCard, 'pointerup', { clientX: 260, clientY: 200, pointerId: 1 });
    });
    assert.equal(fitnessVal.textContent, '065');

    // Valid swipe on Mindfulness card followed immediately by synthetic click:
    // onAdjust runs (018 -> 019), and synthetic click is consumed without re-triggering onSelect twice
    const mindfulnessCard = screen.getByTestId('counter-card-seed-mindfulness');
    const mindfulnessVal = screen.getByTestId('counter-value-seed-mindfulness');
    assert.equal(mindfulnessVal.textContent, '018');

    act(() => {
      dispatchPointer(mindfulnessCard, 'pointerdown', { clientX: 100, clientY: 200, pointerId: 2 });
      dispatchPointer(mindfulnessCard, 'pointerup', { clientX: 200, clientY: 202, pointerId: 2 });
      fireEvent.click(mindfulnessCard);
    });
    assert.equal(mindfulnessVal.textContent, '019');
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

