import './domHarness';
import test from 'node:test';
import assert from 'node:assert/strict';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from '../App';
import { MAX_BACKUP_BYTES } from '../utils/counterLogic';
import { loadCounters, saveModalDraft } from '../utils/storage';
import { setupDomTest } from './domHarness';

test('Settings view switches theme and IT/EN language live while syncing document attributes', async () => {
  const ctx = setupDomTest();
  try {
    render(<App />);

    // Default is dark + IT
    assert.equal(document.documentElement.classList.contains('dark'), true);
    assert.equal(document.documentElement.lang, 'it');
    assert.ok(screen.getByRole('heading', { name: 'Contatori Attivi' }));

    // Switch header language to EN
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    assert.equal(document.documentElement.lang, 'en');
    assert.ok(screen.getByRole('heading', { name: 'Active Counters' }));

    // Navigate to lazy SettingsView and switch to Light Kinetic
    fireEvent.click(screen.getByRole('button', { name: 'System settings' }));
    await screen.findByTestId('settings-view');

    fireEvent.click(screen.getByRole('button', { name: 'Light Kinetic' }));
    assert.equal(document.documentElement.classList.contains('dark'), false);

    // Return home via header brand button
    fireEvent.click(screen.getByRole('button', { name: 'Back to counters' }));
    assert.ok(screen.getByTestId('active-counters-view'));
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('Settings backup export/import roundtrip requires password, handles wrong password, and rejects corrupted or oversized files', async () => {
  const ctx = setupDomTest();
  try {
    render(<App />);

    // Increment Hydration from 07 -> 09 so we verify exact restored value
    fireEvent.click(screen.getByRole('button', { name: 'Aumenta Bicchieri d’acqua di 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Aumenta Bicchieri d’acqua di 1' }));
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '09');

    // Open Settings and click Export Encrypted Backup -> opens password dialog
    fireEvent.click(screen.getByRole('button', { name: 'Impostazioni di sistema' }));
    await screen.findByTestId('settings-view');

    fireEvent.click(screen.getByRole('button', { name: 'Esporta Backup Cifrato' }));
    const exportDialog = screen.getByRole('dialog');
    const pwdInput = within(exportDialog).getByLabelText('Password di cifratura') as HTMLInputElement;
    const confirmInput = within(exportDialog).getByLabelText('Conferma password') as HTMLInputElement;
    const exportForm = within(exportDialog)
      .getByRole('button', { name: 'Cifra ed Esporta' })
      .closest('form')!;

    // Short password rejected inline
    fireEvent.change(pwdInput, { target: { value: '12345' } });
    fireEvent.change(confirmInput, { target: { value: '12345' } });
    await act(async () => {
      fireEvent.submit(exportForm);
    });
    assert.ok(within(exportDialog).getByRole('alert').textContent?.includes('almeno 6 caratteri'));

    // Mismatched passwords rejected inline
    fireEvent.change(pwdInput, { target: { value: 'CadenceVault2026!' } });
    fireEvent.change(confirmInput, { target: { value: 'DifferentPass!' } });
    await act(async () => {
      fireEvent.submit(exportForm);
    });
    assert.ok(within(exportDialog).getByRole('alert').textContent?.includes('non coincidono'));

    // Matching password encrypts with AES-256-GCM and downloads file
    fireEvent.change(confirmInput, { target: { value: 'CadenceVault2026!' } });
    fireEvent.submit(exportForm);
    await waitFor(() => {
      assert.equal(screen.queryByRole('dialog') === null, true);
      assert.equal(ctx.capturedBlobs.length, 1);
    });
    await waitFor(
      () => {
        assert.equal(ctx.revokedUrls.length, 1);
      },
      { timeout: 2000 },
    );
    assert.match(ctx.downloadedFilenames[0], /^cadence-backup-\d{4}-\d{2}-\d{2}\.cadence\.json$/);
    assert.ok(screen.getByRole('status').textContent?.includes('esportato'));

    const exportedText = await ctx.capturedBlobs[0].text();
    assert.equal(exportedText.includes('Bicchieri'), false);

    // Delete all counters first via Danger Zone
    fireEvent.click(screen.getByRole('button', { name: 'Elimina tutto' }));
    const confirmDialog = screen.getByRole('dialog');
    fireEvent.click(within(confirmDialog).getByRole('button', { name: 'Elimina tutto' }));
    assert.equal(loadCounters().length, 0);

    // Upload corrupted file -> error toast immediately, password modal does NOT open
    const fileInput = screen.getByLabelText('Ripristina Backup') as HTMLInputElement;
    const corruptFile = new File(['{corrupted-json'], 'broken.cadence.json', {
      type: 'application/json',
    });
    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [corruptFile] } });
    });
    assert.equal(screen.queryByRole('dialog'), null);
    assert.ok(screen.getByRole('status').textContent?.includes('non valido'));

    // Upload oversized file (> 2 MB) -> rejected upfront with size error toast
    const oversizedFile = new File(['x'.repeat(MAX_BACKUP_BYTES + 16)], 'huge.cadence.json', {
      type: 'application/json',
    });
    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [oversizedFile] } });
    });
    assert.equal(screen.queryByRole('dialog'), null);
    assert.ok(screen.getByRole('status').textContent?.includes('troppo grande'));

    // Upload valid encrypted backup -> opens Unlock password dialog
    const validFile = new File([exportedText], 'backup.cadence.json', {
      type: 'application/json',
    });
    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [validFile] } });
    });
    const unlockDialog = await screen.findByRole('dialog');
    const unlockInput = within(unlockDialog).getByLabelText('Password di cifratura') as HTMLInputElement;
    const unlockForm = within(unlockDialog)
      .getByRole('button', { name: 'Decifra e Ripristina' })
      .closest('form')!;

    // Wrong password -> keeps dialog open and shows inline error alert
    fireEvent.change(unlockInput, { target: { value: 'WrongPassword99!' } });
    fireEvent.submit(unlockForm);
    await waitFor(() => {
      assert.ok(within(unlockDialog).getByRole('alert').textContent?.includes('Password errata'));
    });

    // Correct password -> decrypts and restores all 4 counters with value 09
    fireEvent.change(unlockInput, { target: { value: 'CadenceVault2026!' } });
    fireEvent.submit(unlockForm);
    await waitFor(() => {
      assert.equal(screen.queryByRole('dialog') === null, true);
      assert.ok(screen.getByRole('status').textContent?.includes('ripristinato (4'));
    });

    // Return home and verify restored counter value
    fireEvent.click(screen.getByRole('button', { name: 'Torna indietro' }));
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '09');
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('Danger Zone confirmation dialogs support cancel, reset-all, and full wipe to Standby view', async () => {
  const ctx = setupDomTest();
  try {
    saveModalDraft({
      name: 'Bozza temporanea',
      subtitle: '',
      category: 'custom',
      step: 1,
      goalInput: '',
      unit: '',
      multiStep: false,
    });

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Impostazioni di sistema' }));
    await screen.findByTestId('settings-view');

    // 1. Open Reset All dialog and cancel -> values must remain intact
    fireEvent.click(screen.getByRole('button', { name: 'Azzera tutti' }));
    const cancelDialog = screen.getByRole('dialog');
    fireEvent.click(within(cancelDialog).getByRole('button', { name: 'Annulla' }));
    assert.equal(screen.queryByRole('dialog'), null);

    // 2. Confirm Reset All -> all counters zeroed while profiles stay
    fireEvent.click(screen.getByRole('button', { name: 'Azzera tutti' }));
    const resetDialog = screen.getByRole('dialog');
    fireEvent.click(within(resetDialog).getByRole('button', { name: 'Azzera contatori' }));
    fireEvent.click(screen.getByRole('button', { name: 'Torna indietro' }));
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '00');
    assert.equal(screen.getByTestId('counter-value-seed-reading').textContent, '000');

    // 3. Confirm Delete Everything -> wipes counters & session draft and enters Standby view
    fireEvent.click(screen.getByRole('button', { name: 'Impostazioni di sistema' }));
    await screen.findByTestId('settings-view');
    fireEvent.click(screen.getByRole('button', { name: 'Elimina tutto' }));
    const wipeDialog = screen.getByRole('dialog');
    fireEvent.click(within(wipeDialog).getByRole('button', { name: 'Elimina tutto' }));
    assert.equal(window.sessionStorage.getItem('cadence_modal_draft_v1'), null);

    fireEvent.click(screen.getByRole('button', { name: 'Torna indietro' }));
    assert.ok(screen.getByTestId('standby-view'));
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('debounced counter persistence flushes synchronously on pagehide so rapid taps survive immediate reload', () => {
  const ctx = setupDomTest();
  try {
    const { unmount } = render(<App />);

    const plusBtn = screen.getByRole('button', { name: 'Aumenta Bicchieri d’acqua di 1' });
    for (let i = 0; i < 10; i += 1) {
      fireEvent.click(plusBtn);
    }
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '17');

    // Immediately fire pagehide before the 120ms debounce expires
    window.dispatchEvent(new Event('pagehide'));
    unmount();

    // Fresh App mount reads persisted localStorage value = 17
    render(<App />);
    assert.equal(screen.getByTestId('counter-value-seed-hydration').textContent, '17');
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('URL ?view=settings deep-links directly to Settings and disabling Haptic Feedback silences vibration', async () => {
  const ctx = setupDomTest({ url: 'http://localhost:3000/?view=settings' });
  try {
    render(<App />);

    // Deep-link opens Settings view immediately
    await screen.findByTestId('settings-view');

    // Disable Haptic Feedback switch
    const hapticSwitch = screen.getByRole('switch', { name: 'Feedback Aptico' });
    assert.equal(hapticSwitch.getAttribute('aria-checked'), 'true');
    fireEvent.click(hapticSwitch);
    assert.equal(hapticSwitch.getAttribute('aria-checked'), 'false');

    // Return home and clear recorded vibration calls
    fireEvent.click(screen.getByRole('button', { name: 'Torna indietro' }));
    ctx.vibrateCalls.length = 0;

    // Incrementing counters with haptics disabled must NOT invoke navigator.vibrate
    fireEvent.click(screen.getByRole('button', { name: 'Aumenta Bicchieri d’acqua di 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Diminuisci Bicchieri d’acqua' }));
    assert.equal(ctx.vibrateCalls.length, 0);
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('pressing Escape dismisses the Danger Zone confirmation dialog without altering counters', async () => {
  const ctx = setupDomTest();
  try {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Impostazioni di sistema' }));
    await screen.findByTestId('settings-view');

    // Open Delete Everything confirmation dialog
    fireEvent.click(screen.getByRole('button', { name: 'Elimina tutto' }));
    assert.ok(screen.getByRole('dialog'));

    // Pressing Escape must dismiss the confirmation dialog cleanly
    fireEvent.keyDown(window, { key: 'Escape' });
    assert.equal(screen.queryByRole('dialog'), null);

    // Counters remain intact
    assert.equal(loadCounters().length, 4);
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('PWAInstallButton surfaces on beforeinstallprompt, installs cleanly, and OfflineIndicator reacts to connectivity events', async () => {
  const ctx = setupDomTest();
  try {
    render(<App />);

    // Hidden before beforeinstallprompt fires
    assert.equal(screen.queryByRole('button', { name: 'Installa Cadence Counter come app' }), null);

    // Fire beforeinstallprompt -> Install button appears in Header
    let promptCalled = false;
    const installEvent = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    };
    installEvent.prompt = async () => {
      promptCalled = true;
    };
    installEvent.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'android' });

    act(() => {
      window.dispatchEvent(installEvent);
    });

    const installBtn = await screen.findByRole('button', {
      name: 'Installa Cadence Counter come app',
    });
    await act(async () => {
      fireEvent.click(installBtn);
    });
    assert.equal(promptCalled, true);
    await waitFor(() => {
      assert.equal(
        screen.queryByRole('button', { name: 'Installa Cadence Counter come app' }) === null,
        true,
      );
    });

    // Offline indicator appears on offline event and clears on online event
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    assert.ok(screen.getByText('Modalità offline — Dati locali attivi'));

    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    assert.equal(screen.queryByText('Modalità offline — Dati locali attivi'), null);
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('PWAInstallButton clears single-use beforeinstallprompt when user dismisses install dialog', async () => {
  const ctx = setupDomTest();
  try {
    render(<App />);

    let promptCalls = 0;
    const installEvent = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    };
    installEvent.prompt = async () => {
      promptCalls += 1;
    };
    installEvent.userChoice = Promise.resolve({ outcome: 'dismissed', platform: 'android' });

    act(() => {
      window.dispatchEvent(installEvent);
    });

    const installBtn = await screen.findByRole('button', {
      name: 'Installa Cadence Counter come app',
    });
    await act(async () => {
      fireEvent.click(installBtn);
    });

    assert.equal(promptCalls, 1);
    await waitFor(() => {
      assert.equal(
        screen.queryByRole('button', { name: 'Installa Cadence Counter come app' }) === null,
        true,
      );
    });
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});

test('restoring an English encrypted backup while filters are active resets filters and localizes toast', async () => {
  const ctx = setupDomTest();
  try {
    const { encryptBackup } = await import('../utils/counterLogic');
    const enBackupText = await encryptBackup(
      [
        {
          id: 'en-1',
          name: 'Morning Hydration',
          subtitle: 'Glass 250ml',
          category: 'hydration',
          color: 'cyan',
          value: 6,
          goal: 8,
          step: 1,
          unit: 'cups',
          multiStep: false,
          createdAt: 1000,
          updatedAt: 1000,
        },
      ],
      {
        theme: 'light',
        language: 'en',
        volumeKeys: true,
        gestureSwipe: true,
        hapticFeedback: false,
      },
      'EnglishVault#2026',
    );

    render(<App />);

    // Activate a non-matching category filter ('Fitness') and incomplete-only filter on Home
    const nav = screen.getByRole('navigation', { name: 'Filtri categoria' });
    fireEvent.click(within(nav).getByRole('button', { name: 'Fitness' }));
    fireEvent.click(screen.getByRole('button', { name: /Solo incompleti/i }));

    // Open Settings and restore the English backup
    fireEvent.click(screen.getByRole('button', { name: 'Impostazioni di sistema' }));
    await screen.findByTestId('settings-view');

    const fileInput = screen.getByLabelText('Ripristina Backup') as HTMLInputElement;
    const backupFile = new File([enBackupText], 'en-backup.cadence.json', {
      type: 'application/json',
    });
    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [backupFile] } });
    });

    const unlockDialog = await screen.findByRole('dialog');
    const unlockInput = within(unlockDialog).getByLabelText('Password di cifratura') as HTMLInputElement;
    const unlockForm = within(unlockDialog)
      .getByRole('button', { name: 'Decifra e Ripristina' })
      .closest('form')!;

    ctx.vibrateCalls.length = 0;
    fireEvent.change(unlockInput, { target: { value: 'EnglishVault#2026' } });
    fireEvent.submit(unlockForm);

    await waitFor(() => {
      assert.equal(screen.queryByRole('dialog') === null, true);
      assert.ok(screen.getByRole('status').textContent?.includes('Backup restored (1'));
    });

    // Restored settings had hapticFeedback: false -> no vibration fired on restore
    assert.equal(ctx.vibrateCalls.length, 0);
    assert.equal(document.documentElement.lang, 'en');
    assert.equal(document.documentElement.classList.contains('dark'), false);

    // Return home -> filter must have reset to 'All' so the Hydration counter is visible immediately
    fireEvent.click(screen.getByRole('button', { name: 'Go back' }));
    assert.ok(screen.getByText('Morning Hydration'));
  } finally {
    cleanup();
    ctx.cleanupDom();
  }
});



