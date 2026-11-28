import './domHarness';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';
import { saveCounters } from '../utils/storage';
import { setupDomTest } from './domHarness';

test('Standby view renders when empty, updates HUD tally pad buffer, and launches localized presets into modal', async () => {
  const ctx = setupDomTest();
  try {
    // Seed empty initialized state -> Standby view
    saveCounters([]);
    render(<App />);

    assert.ok(screen.getByTestId('standby-view'));
    assert.ok(screen.getByText('BUF:0/32'));

    // Tapping central Hologram Tally Pad increments buffer & triggers haptics
    const tallyPad = screen.getByRole('button', { name: 'Tocca HUD' });
    fireEvent.click(tallyPad);
    fireEvent.click(tallyPad);
    assert.ok(screen.getByText('BUF:2/32'));
    assert.ok(ctx.vibrateCalls.length >= 2);

    // Quick preset button ("Allenamento") opens CounterSheetModal pre-filled
    fireEvent.click(screen.getByRole('button', { name: 'Allenamento' }));
    const dialog = await screen.findByRole('dialog');
    const nameInput = within(dialog).getByLabelText(/ETICHETTA/i) as HTMLInputElement;
    const goalInput = within(dialog).getByLabelText(/OBIETTIVO/i) as HTMLInputElement;
    const unitInput = within(dialog).getByLabelText(/UNITÀ/i) as HTMLInputElement;

    assert.equal(nameInput.value, 'Sessione Allenamento');
    assert.equal(goalInput.value, '50');
    assert.equal(unitInput.value, 'reps');

    // Submit preset -> transitions from Standby to Active Counters view
    const form = within(dialog).getByRole('button', { name: /Inizia Tracciamento/i }).closest('form')!;
    fireEvent.submit(form);
    assert.equal(screen.queryByRole('dialog'), null);
    assert.ok(screen.getByTestId('active-counters-view'));
    assert.ok(screen.getByText('Sessione Allenamento'));
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('CounterSheetModal enforces inline form validation and persists unsaved drafts across app reloads', async () => {
  const ctx = setupDomTest();
  try {
    const { unmount } = render(<App />);

    // Open Create Modal
    fireEvent.click(screen.getByRole('button', { name: 'Nuovo contatore' }));
    const dialog = await screen.findByRole('dialog');

    // 1. Empty name -> inline alert appears and modal remains open
    const form = within(dialog).getByRole('button', { name: /Inizia Tracciamento/i }).closest('form')!;
    fireEvent.submit(form);
    const nameAlert = within(dialog).getByRole('alert');
    assert.ok(nameAlert.textContent?.includes('Inserisci un nome'));

    // 2. Non-integer goal (1.5) -> goal validation alert appears
    const nameInput = within(dialog).getByLabelText(/ETICHETTA/i) as HTMLInputElement;
    const goalInput = within(dialog).getByLabelText(/OBIETTIVO/i) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: 'Sessioni Studio' } });
    fireEvent.change(goalInput, { target: { value: '1.5' } });
    fireEvent.submit(form);
    const goalAlert = within(dialog).getByRole('alert');
    assert.ok(goalAlert.textContent?.includes('maggiore di zero'));

    // 3. Fix goal to 10, leave modal unsaved, unmount/remount App to simulate tab reload
    fireEvent.change(goalInput, { target: { value: '10' } });
    fireEvent.click(within(dialog).getByRole('button', { name: '+5 DELTA' }));
    unmount();

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Nuovo contatore' }));
    const reopenedDialog = await screen.findByRole('dialog');
    const restoredName = within(reopenedDialog).getByLabelText(/ETICHETTA/i) as HTMLInputElement;
    const restoredGoal = within(reopenedDialog).getByLabelText(/OBIETTIVO/i) as HTMLInputElement;

    assert.equal(restoredName.value, 'Sessioni Studio');
    assert.equal(restoredGoal.value, '10');
    assert.equal(
      within(reopenedDialog).getByRole('button', { name: '+5 DELTA' }).getAttribute('aria-pressed'),
      'true',
    );

    // 4. Submit valid counter -> clears sessionStorage draft and adds counter at top
    const reopenedForm = within(reopenedDialog)
      .getByRole('button', { name: /Inizia Tracciamento/i })
      .closest('form')!;
    fireEvent.submit(reopenedForm);
    assert.equal(screen.queryByRole('dialog'), null);
    assert.equal(window.sessionStorage.getItem('cadence_modal_draft_v1'), null);
    const cards = screen.getAllByRole('article');
    assert.equal(cards.length, 5);
    assert.ok(within(cards[0]).getByText('Sessioni Studio'));
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('creating a custom open-ended multi-step counter dynamically reveals Altro filter and multi-step grid', async () => {
  const ctx = setupDomTest();
  try {
    render(<App />);

    // Initially none of the 4 seed counters are 'custom', so 'Altro' pill is hidden
    const nav = screen.getByRole('navigation', { name: 'Filtri categoria' });
    assert.equal(within(nav).queryByRole('button', { name: 'Altro' }), null);

    // Open Create modal and configure a custom, open-ended (no goal), multi-step counter
    fireEvent.click(screen.getByRole('button', { name: 'Nuovo contatore' }));
    const dialog = await screen.findByRole('dialog');

    fireEvent.change(within(dialog).getByLabelText(/ETICHETTA/i), {
      target: { value: 'Caffè Giornalieri' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Altro' }));
    fireEvent.click(within(dialog).getByRole('switch', { name: /Griglia multi-incremento/i }));

    const form = within(dialog)
      .getByRole('button', { name: /Inizia Tracciamento/i })
      .closest('form')!;
    fireEvent.submit(form);

    // 'Altro' category filter pill now appears dynamically
    const customFilterBtn = within(nav).getByRole('button', { name: 'Altro' });
    fireEvent.click(customFilterBtn);

    const filteredCards = screen.getAllByRole('article');
    assert.equal(filteredCards.length, 1);
    const customCard = filteredCards[0];
    assert.ok(within(customCard).getByText('Caffè Giornalieri'));
    assert.equal(within(customCard).queryByText(/\//), null); // open-ended: no '/ goal' suffix

    // Multi-step buttons (+1, +5, +10) are rendered and functional
    fireEvent.click(within(customCard).getByRole('button', { name: 'Aumenta Caffè Giornalieri di 5' }));
    assert.ok(within(customCard).getByText('005'));
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('CounterSheetModal closes cleanly via both X button and backdrop overlay click', async () => {
  const ctx = setupDomTest();
  try {
    render(<App />);

    // Close via X button
    fireEvent.click(screen.getByRole('button', { name: 'Nuovo contatore' }));
    const dialog1 = await screen.findByRole('dialog');
    fireEvent.click(within(dialog1).getByRole('button', { name: 'Chiudi pannello' }));
    assert.equal(screen.queryByRole('dialog'), null);

    // Close via backdrop click
    fireEvent.click(screen.getByRole('button', { name: 'Nuovo contatore' }));
    const dialog2 = await screen.findByRole('dialog');
    fireEvent.click(dialog2);
    assert.equal(screen.queryByRole('dialog'), null);
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('canceling a Standby quick preset does not pollute sessionStorage draft for subsequent blank modals', async () => {
  const ctx = setupDomTest();
  try {
    saveCounters([]);
    render(<App />);

    // Open Allenamento preset and dismiss it without saving
    fireEvent.click(screen.getByRole('button', { name: 'Allenamento' }));
    const presetDialog = await screen.findByRole('dialog');
    assert.equal(
      (within(presetDialog).getByLabelText(/ETICHETTA/i) as HTMLInputElement).value,
      'Sessione Allenamento',
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    assert.equal(screen.queryByRole('dialog'), null);
    assert.equal(window.sessionStorage.getItem('cadence_modal_draft_v1'), null);

    // Opening a blank new counter modal must start completely empty
    fireEvent.click(screen.getByRole('button', { name: 'Nuovo contatore' }));
    const blankDialog = await screen.findByRole('dialog');
    assert.equal((within(blankDialog).getByLabelText(/ETICHETTA/i) as HTMLInputElement).value, '');
    assert.equal((within(blankDialog).getByLabelText(/OBIETTIVO/i) as HTMLInputElement).value, '');
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('deleting the last custom counter while filtered on Altro automatically resets category filter to all', async () => {
  const ctx = setupDomTest();
  try {
    render(<App />);

    // Create a single custom counter
    fireEvent.click(screen.getByRole('button', { name: 'Nuovo contatore' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/ETICHETTA/i), {
      target: { value: 'Note Rapide' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Altro' }));
    const form = within(dialog)
      .getByRole('button', { name: /Inizia Tracciamento/i })
      .closest('form')!;
    fireEvent.submit(form);

    // Filter by 'Altro' so only the custom counter is shown
    const nav = screen.getByRole('navigation', { name: 'Filtri categoria' });
    fireEvent.click(within(nav).getByRole('button', { name: 'Altro' }));
    assert.equal(screen.getAllByRole('article').length, 1);

    // Delete the sole custom counter via its 3-dot contextual menu
    fireEvent.click(screen.getByRole('button', { name: 'Opzioni contatore Note Rapide' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Elimina Contatore' }));

    // 'Altro' pill disappears and filter automatically resets to 'Tutti', showing all 4 seed counters
    assert.equal(within(nav).queryByRole('button', { name: 'Altro' }), null);
    assert.equal(
      within(nav).getByRole('button', { name: /^Tutti/ }).getAttribute('aria-pressed'),
      'true',
    );
    assert.equal(screen.getAllByRole('article').length, 4);
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('CounterSheetModal supports 8 dual-theme custom colors on create and edit with category auto-suggestion and persistence', async () => {
  const ctx = setupDomTest();
  try {
    const { unmount } = render(<App />);

    // Open New Counter modal -> default category Hydration auto-selects Ciano
    fireEvent.click(screen.getByRole('button', { name: 'Nuovo contatore' }));
    const dialog = await screen.findByRole('dialog');
    const colorGroup = within(dialog).getByRole('group', { name: /Colore Contatore/i });
    const colorButtons = within(colorGroup).getAllByRole('button');
    assert.equal(colorButtons.length, 8);
    assert.equal(within(colorGroup).getByRole('button', { name: 'Ciano' }).getAttribute('aria-pressed'), 'true');

    // Switching category before manual color selection auto-updates suggested color (Fitness -> Blu)
    fireEvent.click(within(dialog).getByRole('button', { name: 'Fitness' }));
    assert.equal(within(colorGroup).getByRole('button', { name: 'Blu' }).getAttribute('aria-pressed'), 'true');

    // Picking a manual custom color (Ambra) overrides auto-suggestion even if category changes
    fireEvent.click(within(colorGroup).getByRole('button', { name: 'Ambra' }));
    assert.equal(within(colorGroup).getByRole('button', { name: 'Ambra' }).getAttribute('aria-pressed'), 'true');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lettura' }));
    assert.equal(within(colorGroup).getByRole('button', { name: 'Ambra' }).getAttribute('aria-pressed'), 'true');

    // Submit counter and verify card uses amber accent
    fireEvent.change(within(dialog).getByLabelText(/ETICHETTA/i), {
      target: { value: 'Caffè Giornaliero' },
    });
    const form = within(dialog)
      .getByRole('button', { name: /Inizia Tracciamento/i })
      .closest('form')!;
    fireEvent.submit(form);

    const createdCard = screen.getAllByRole('article')[0];
    assert.equal(createdCard.getAttribute('data-color'), 'amber');

    // Edit existing Hydration counter color from Ciano -> Rosa
    fireEvent.click(screen.getByRole('button', { name: 'Opzioni contatore Bicchieri d’acqua' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Modifica Dettagli' }));
    const editDialog = await screen.findByRole('dialog');
    const editColorGroup = within(editDialog).getByRole('group', { name: /Colore Contatore/i });
    assert.equal(
      within(editColorGroup).getByRole('button', { name: 'Ciano' }).getAttribute('aria-pressed'),
      'true',
    );
    fireEvent.click(within(editColorGroup).getByRole('button', { name: 'Rosa' }));
    const editForm = within(editDialog)
      .getByRole('button', { name: /Salva Modifiche/i })
      .closest('form')!;
    fireEvent.submit(editForm);

    assert.equal(
      screen.getByTestId('counter-card-seed-hydration').getAttribute('data-color'),
      'rose',
    );

    // Flush and reload -> both custom colors persist cleanly
    window.dispatchEvent(new Event('pagehide'));
    unmount();

    render(<App />);
    assert.equal(screen.getAllByRole('article')[0].getAttribute('data-color'), 'amber');
    assert.equal(
      screen.getByTestId('counter-card-seed-hydration').getAttribute('data-color'),
      'rose',
    );
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('CounterCard displays daily goal alongside unit and custom subtitle when all optional fields are filled', async () => {
  const ctx = setupDomTest();
  try {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Nuovo contatore' }));
    const dialog = await screen.findByRole('dialog');

    fireEvent.change(within(dialog).getByLabelText(/ETICHETTA/i), {
      target: { value: 'Tè Verde' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Altro' }));
    fireEvent.change(within(dialog).getByLabelText(/OBIETTIVO GIORNALIERO/i), {
      target: { value: '12' },
    });
    fireEvent.change(within(dialog).getByLabelText(/UNITÀ/i), {
      target: { value: 'tazze' },
    });
    fireEvent.change(within(dialog).getByLabelText(/NOTA/i), {
      target: { value: 'Infuso pomeridiano' },
    });

    const form = within(dialog)
      .getByRole('button', { name: /Inizia Tracciamento/i })
      .closest('form')!;
    fireEvent.submit(form);

    const createdCard = screen.getAllByRole('article')[0];
    assert.ok(within(createdCard).getByText('Tè Verde'));
    assert.ok(within(createdCard).getByText('Infuso pomeridiano'));
    assert.ok(within(createdCard).getByText('/ 12'));
    assert.ok(within(createdCard).getByText('tazze'));
    assert.ok(within(createdCard).getByText('Altro'));
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('legacy "Passo: +1" subtitle is hidden on CounterCard and cleared when editing in CounterSheetModal', async () => {
  const ctx = setupDomTest();
  try {
    saveCounters([
      {
        id: 'legacy-1',
        name: 'Contatore Legacy',
        subtitle: 'Passo: +1',
        category: 'custom',
        color: 'cyan',
        value: 3,
        goal: null,
        step: 1,
        unit: '',
        multiStep: false,
        createdAt: 1000,
        updatedAt: 1000,
      },
      {
        id: 'combo-goal-only',
        name: 'Solo Obiettivo',
        subtitle: 'Nota',
        category: 'hydration',
        color: 'emerald',
        value: 4,
        goal: 10,
        step: 1,
        unit: '',
        multiStep: false,
        createdAt: 1001,
        updatedAt: 1001,
      },
      {
        id: 'combo-unit-only',
        name: 'Solo Unità',
        subtitle: '',
        category: 'fitness',
        color: 'blue',
        value: 15,
        goal: null,
        step: 5,
        unit: 'km',
        multiStep: false,
        createdAt: 1002,
        updatedAt: 1002,
      },
    ]);

    render(<App />);

    // Legacy "Passo: +1" must not appear on the card
    const legacyCard = screen.getByTestId('counter-card-legacy-1');
    assert.equal(within(legacyCard).queryByText(/Passo:/i) === null, true);

    // Goal-only card shows "/ 10", unit-only card shows "km" and no "/"
    const goalOnlyCard = screen.getByTestId('counter-card-combo-goal-only');
    assert.ok(within(goalOnlyCard).getByText('/ 10'));
    const unitOnlyCard = screen.getByTestId('counter-card-combo-unit-only');
    assert.ok(within(unitOnlyCard).getByText('km'));
    assert.equal(within(unitOnlyCard).queryByText(/\//) === null, true);

    // Opening Edit modal for legacy counter must pre-fill subtitle as empty string
    fireEvent.click(screen.getByRole('button', { name: 'Opzioni contatore Contatore Legacy' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Modifica Dettagli' }));
    const editDialog = await screen.findByRole('dialog');
    const subtitleInput = within(editDialog).getByLabelText(/NOTA/i) as HTMLInputElement;
    assert.equal(subtitleInput.value, '');
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});





