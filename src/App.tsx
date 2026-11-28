import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ActiveCountersView } from './components/ActiveCountersView';
import { Header } from './components/Header';
import { OfflineIndicator } from './components/OfflineIndicator';
import { StandbyView } from './components/StandbyView';
import { Toast } from './components/Toast';

const SettingsView = lazy(() =>
  import('./components/SettingsView').then((module) => ({ default: module.SettingsView })),
);
const CounterSheetModal = lazy(() =>
  import('./components/CounterSheetModal').then((module) => ({
    default: module.CounterSheetModal,
  })),
);
import type {
  AppSettings,
  AppView,
  Counter,
  CounterCategory,
  CounterDraft,
  Language,
  SortMode,
  ThemeMode,
} from './types/cadence';
import {
  adjustCounterValue,
  createCounterFromDraft,
  decryptBackup,
  encryptBackup,
  inspectBackupEnvelope,
  MAX_BACKUP_BYTES,
  nextSortMode,
  resetAllCounters,
  resetCounterValue,
  updateCounterFromDraft,
} from './utils/counterLogic';
import { getTranslations } from './utils/i18n';
import {
  extractVolumeKeyDirection,
  NATIVE_VOLUME_KEY_EVENT,
  registerAndroidBackHandler,
  setNativeVolumeKeysEnabled,
  syncNativeStatusBar,
} from './utils/nativeBridge';
import {
  clearAllLocalData,
  DEFAULT_SETTINGS,
  loadCounters,
  loadSelectedCounterId,
  loadSettings,
  saveCounters,
  saveSelectedCounterId,
  saveSettings,
  triggerHaptic,
} from './utils/storage';

export default function App() {
  const [counters, setCounters] = useState<Counter[]>(() => loadCounters());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeView, setActiveView] = useState<AppView>(() => {
    if (typeof window === 'undefined') return 'home';
    const params = new URLSearchParams(window.location.search);
    return params.get('view') === 'settings' ? 'settings' : 'home';
  });

  const [selectedCategory, setSelectedCategory] = useState<CounterCategory | 'all'>('all');
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('manual');
  const [selectedCounterId, setSelectedCounterId] = useState<string | null>(() =>
    loadSelectedCounterId(),
  );

  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingCounter, setEditingCounter] = useState<Counter | null>(null);
  const [sheetPreset, setSheetPreset] = useState<Partial<CounterDraft> | null>(null);

  const [toast, setToast] = useState<{ message: string; tone: 'info' | 'error' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const countersRef = useRef(counters);
  countersRef.current = counters;
  const selectedCounterIdRef = useRef(selectedCounterId);
  selectedCounterIdRef.current = selectedCounterId;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const t = getTranslations(settings.language);
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string, tone: 'info' | 'error' = 'info') => {
    setToast({ message, tone });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  // Sync theme, PWA theme-color, and language attributes onto <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = settings.language;
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', settings.theme === 'dark' ? '#060911' : '#f4f7fb');
    }
    void syncNativeStatusBar(settings.theme);
    saveSettings(settings);
  }, [settings]);

  // Handle Android hardware/gesture Back button via Capacitor App plugin
  useEffect(() => {
    return registerAndroidBackHandler(() => {
      if (isSheetOpen) {
        setIsSheetOpen(false);
        setEditingCounter(null);
        setSheetPreset(null);
        return true;
      }
      // Close any open modal dialog (backup/confirm/iOS guide) or contextual 3-dot card menu first
      if (document.querySelector('[role="dialog"], [role="menu"]')) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        return true;
      }
      if (activeView === 'settings') {
        setActiveView('home');
        return true;
      }
      return false;
    });
  }, [isSheetOpen, activeView]);

  // Batch rapid counter persistence writes (120ms) with guaranteed synchronous flush on reload/close
  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveCounters(countersRef.current);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [counters]);

  useEffect(() => {
    const flushCounters = () => saveCounters(countersRef.current);
    window.addEventListener('pagehide', flushCounters);
    window.addEventListener('beforeunload', flushCounters);
    return () => {
      window.removeEventListener('pagehide', flushCounters);
      window.removeEventListener('beforeunload', flushCounters);
      flushCounters();
    };
  }, []);

  // Keep selectedCounterId valid and persisted in sessionStorage across reloads
  useEffect(() => {
    if (counters.length === 0) {
      setSelectedCounterId(null);
      saveSelectedCounterId(null);
      return;
    }
    if (!selectedCounterId || !counters.some((c) => c.id === selectedCounterId)) {
      const firstId = counters[0].id;
      setSelectedCounterId(firstId);
      saveSelectedCounterId(firstId);
      return;
    }
    saveSelectedCounterId(selectedCounterId);
  }, [counters, selectedCounterId]);

  // Avoid leaving the user stuck on a disappeared 'custom' category filter after deleting the last custom counter
  useEffect(() => {
    if (selectedCategory === 'custom' && !counters.some((c) => c.category === 'custom')) {
      setSelectedCategory('all');
    }
  }, [counters, selectedCategory]);

  const handleAdjustCounter = useCallback((id: string, delta: number) => {
    triggerHaptic(settingsRef.current.hapticFeedback, 18);
    setSelectedCounterId(id);
    setCounters((prev) =>
      prev.map((counter) => (counter.id === id ? adjustCounterValue(counter, delta) : counter)),
    );
  }, []);

  // Hardware Volume (native Android Capacitor + browser keyboard) & Arrow key shortcuts
  const hasCounters = counters.length > 0;
  const shouldListenVolumeKeys =
    settings.volumeKeys && activeView === 'home' && !isSheetOpen && hasCounters;

  useEffect(() => {
    void setNativeVolumeKeysEnabled(shouldListenVolumeKeys);
    if (!shouldListenVolumeKeys) {
      return;
    }

    const adjustActiveCounter = (direction: 'up' | 'down') => {
      if (document.querySelector('[role="menu"], [role="dialog"]')) {
        return;
      }
      const currentCounters = countersRef.current;
      const activeId = selectedCounterIdRef.current ?? currentCounters[0]?.id;
      const targetCounter = currentCounters.find((c) => c.id === activeId);
      if (!targetCounter) return;
      handleAdjustCounter(
        targetCounter.id,
        direction === 'up' ? targetCounter.step : -targetCounter.step,
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          target.closest('[role="menu"]') !== null ||
          target.closest('[role="dialog"]') !== null)
      ) {
        return;
      }

      if (
        event.key === 'AudioVolumeUp' ||
        event.key === 'ArrowUp' ||
        event.key === '+'
      ) {
        event.preventDefault();
        adjustActiveCounter('up');
      } else if (
        event.key === 'AudioVolumeDown' ||
        event.key === 'ArrowDown' ||
        event.key === '-'
      ) {
        event.preventDefault();
        adjustActiveCounter('down');
      }
    };

    const handleNativeVolumeKey = (event: Event) => {
      const direction = extractVolumeKeyDirection(event);
      if (!direction) return;
      adjustActiveCounter(direction);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener(NATIVE_VOLUME_KEY_EVENT, handleNativeVolumeKey);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener(NATIVE_VOLUME_KEY_EVENT, handleNativeVolumeKey);
      void setNativeVolumeKeysEnabled(false);
    };
  }, [shouldListenVolumeKeys, handleAdjustCounter]);

  const handleLanguageChange = useCallback((language: Language) => {
    triggerHaptic(settingsRef.current.hapticFeedback, 12);
    setSettings((prev) => ({ ...prev, language }));
  }, []);

  const handleThemeChange = useCallback((theme: ThemeMode) => {
    triggerHaptic(settingsRef.current.hapticFeedback, 15);
    setSettings((prev) => ({ ...prev, theme }));
  }, []);

  const handleToggleSetting = useCallback(
    (key: 'volumeKeys' | 'gestureSwipe' | 'hapticFeedback') => {
      setSettings((prev) => {
        const next = !prev[key];
        if (key === 'hapticFeedback' ? next : prev.hapticFeedback) {
          triggerHaptic(true, 15);
        }
        return { ...prev, [key]: next };
      });
    },
    [],
  );

  const handleOpenCreate = useCallback((preset?: Partial<CounterDraft>) => {
    triggerHaptic(settingsRef.current.hapticFeedback, 15);
    setEditingCounter(null);
    setSheetPreset(preset ?? null);
    setIsSheetOpen(true);
  }, []);

  const handleOpenCreateBlank = useCallback(() => {
    handleOpenCreate();
  }, [handleOpenCreate]);

  const handleOpenEdit = useCallback((counter: Counter) => {
    triggerHaptic(settingsRef.current.hapticFeedback, 15);
    setEditingCounter(counter);
    setSheetPreset(null);
    setIsSheetOpen(true);
  }, []);

  const handleCloseSheet = useCallback(() => {
    setIsSheetOpen(false);
    setEditingCounter(null);
    setSheetPreset(null);
  }, []);

  const handleSubmitSheet = useCallback(
    (draft: CounterDraft) => {
      const currentSettings = settingsRef.current;
      const currentT = tRef.current;
      triggerHaptic(currentSettings.hapticFeedback, [25, 35, 25]);
      if (editingCounter) {
        setCounters((prev) =>
          prev.map((c) =>
            c.id === editingCounter.id
              ? updateCounterFromDraft(c, draft, Date.now(), currentSettings.language)
              : c,
          ),
        );
        showToast(currentT.toastUpdated(draft.name.trim()));
      } else {
        const id =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `counter-${Date.now()}`;
        const created = createCounterFromDraft(draft, id, Date.now(), currentSettings.language);
        setCounters((prev) => [created, ...prev]);
        setSelectedCategory('all');
        setOnlyIncomplete(false);
        setSelectedCounterId(created.id);
        showToast(currentT.toastCreated(created.name));
      }
      setIsSheetOpen(false);
      setEditingCounter(null);
      setSheetPreset(null);
    },
    [editingCounter, showToast],
  );

  const handleResetCounter = useCallback(
    (id: string) => {
      const target = countersRef.current.find((c) => c.id === id);
      if (!target) return;
      triggerHaptic(settingsRef.current.hapticFeedback, 20);
      setCounters((prev) => prev.map((c) => (c.id === id ? resetCounterValue(c) : c)));
      showToast(tRef.current.toastReset(target.name));
    },
    [showToast],
  );

  const handleDeleteCounter = useCallback(
    (id: string) => {
      const target = countersRef.current.find((c) => c.id === id);
      if (!target) return;
      triggerHaptic(settingsRef.current.hapticFeedback, [20, 30]);
      setCounters((prev) => prev.filter((c) => c.id !== id));
      showToast(tRef.current.toastDeleted(target.name));
    },
    [showToast],
  );

  const handleResetAllCounters = () => {
    triggerHaptic(settings.hapticFeedback, [25, 40, 25]);
    setCounters((prev) => resetAllCounters(prev));
    showToast(t.toastResetAllDone);
  };

  const handleDeleteEverything = () => {
    triggerHaptic(settings.hapticFeedback, [35, 50, 35]);
    clearAllLocalData();
    setCounters([]);
    setSettings({ ...DEFAULT_SETTINGS, theme: settings.theme, language: settings.language });
    setSelectedCategory('all');
    setOnlyIncomplete(false);
    setSortMode('manual');
    showToast(t.toastDeleteAllDone);
  };

  const handleExportBackup = async (password: string) => {
    const serialized = await encryptBackup(countersRef.current, settingsRef.current, password);
    triggerHaptic(settingsRef.current.hapticFeedback, 20);
    const blob = new Blob([serialized], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cadence-backup-${new Date().toISOString().slice(0, 10)}.cadence.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Defer revocation so mobile browsers / Android WebView can finish initiating the download
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
    showToast(tRef.current.toastBackupExported);
  };

  const handleInspectBackupFile = async (
    file: File,
  ): Promise<{ content: string; fileName: string } | null> => {
    if (file.size > MAX_BACKUP_BYTES) {
      showToast(tRef.current.toastBackupTooLarge, 'error');
      return null;
    }
    try {
      const content = await file.text();
      inspectBackupEnvelope(content);
      return { content, fileName: file.name };
    } catch (error) {
      if (error instanceof Error && error.message === 'BACKUP_TOO_LARGE') {
        showToast(tRef.current.toastBackupTooLarge, 'error');
      } else {
        showToast(tRef.current.toastBackupError, 'error');
      }
      return null;
    }
  };

  const handleDecryptAndRestoreBackup = async (
    content: string,
    password: string,
  ): Promise<'ok' | 'wrong-password' | 'error'> => {
    try {
      const restored = await decryptBackup(content, password);
      setCounters(restored.counters);
      setSettings((prev) => ({
        ...prev,
        ...restored.settings,
      }));
      setSelectedCategory('all');
      setOnlyIncomplete(false);
      setSortMode('manual');
      triggerHaptic(restored.settings.hapticFeedback, [20, 30, 20]);
      showToast(getTranslations(restored.settings.language).toastBackupRestored(restored.counters.length));
      return 'ok';
    } catch (error) {
      if (error instanceof Error && error.message === 'WRONG_PASSWORD') {
        return 'wrong-password';
      }
      if (error instanceof Error && error.message === 'BACKUP_TOO_LARGE') {
        showToast(tRef.current.toastBackupTooLarge, 'error');
      } else {
        showToast(tRef.current.toastBackupError, 'error');
      }
      return 'error';
    }
  };

  const handleToggleIncomplete = () => {
    setOnlyIncomplete((prev) => {
      const next = !prev;
      showToast(next ? t.toastFilterIncompleteOn : t.toastFilterIncompleteOff);
      return next;
    });
  };

  const handleCycleSort = () => {
    const next = nextSortMode(sortMode);
    setSortMode(next);
    showToast(t.toastSortChanged(t.sortLabels[next]));
  };

  const bgPatternClass =
    activeView === 'settings'
      ? settings.theme === 'dark'
        ? 'cyber-dots-dark'
        : 'cyber-dots-light'
      : settings.theme === 'dark'
        ? 'cyber-grid-dark'
        : 'cyber-grid-light';

  return (
    <div
      className={`min-h-screen w-full flex flex-col text-slate-900 dark:text-[#dee5f2] font-sans transition-colors duration-200 ${bgPatternClass}`}
    >
      <Header
        language={settings.language}
        activeView={activeView}
        t={t}
        onLanguageChange={handleLanguageChange}
        onNavigate={setActiveView}
      />

      <main className="flex-1 w-full pt-16 relative">
        <OfflineIndicator t={t} />
        {activeView === 'settings' ? (
          <Suspense fallback={null}>
            <SettingsView
              settings={settings}
              t={t}
              onBack={() => setActiveView('home')}
              onThemeChange={handleThemeChange}
              onToggleSetting={handleToggleSetting}
              onExportBackup={handleExportBackup}
              onInspectBackupFile={handleInspectBackupFile}
              onDecryptAndRestoreBackup={handleDecryptAndRestoreBackup}
              onResetAllCounters={handleResetAllCounters}
              onDeleteEverything={handleDeleteEverything}
            />
          </Suspense>
        ) : counters.length === 0 ? (
          <StandbyView
            t={t}
            onHaptic={() => triggerHaptic(settings.hapticFeedback, 25)}
            onOpenCreate={handleOpenCreate}
          />
        ) : (
          <ActiveCountersView
            counters={counters}
            selectedCategory={selectedCategory}
            onlyIncomplete={onlyIncomplete}
            sortMode={sortMode}
            selectedCounterId={selectedCounterId}
            gestureSwipeEnabled={settings.gestureSwipe}
            t={t}
            onSelectCategory={setSelectedCategory}
            onToggleIncomplete={handleToggleIncomplete}
            onCycleSort={handleCycleSort}
            onSelectCounter={setSelectedCounterId}
            onAdjustCounter={handleAdjustCounter}
            onEditCounter={handleOpenEdit}
            onResetCounter={handleResetCounter}
            onDeleteCounter={handleDeleteCounter}
            onOpenCreate={handleOpenCreateBlank}
          />
        )}
      </main>

      {isSheetOpen && (
        <Suspense fallback={null}>
          <CounterSheetModal
            isOpen={isSheetOpen}
            editingCounter={editingCounter}
            initialPreset={sheetPreset}
            t={t}
            onClose={handleCloseSheet}
            onSubmit={handleSubmitSheet}
          />
        </Suspense>
      )}

      <Toast message={toast?.message ?? null} tone={toast?.tone} />
    </div>
  );
}
