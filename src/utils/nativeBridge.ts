import { App as CapApp } from '@capacitor/app';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';
import type { ThemeMode } from '../types/cadence';

export type VolumeKeyDirection = 'up' | 'down';

export const NATIVE_VOLUME_KEY_EVENT = 'cadenceVolumeKey';

interface CadenceVolumeKeysPlugin {
  setEnabled(options: { enabled: boolean }): Promise<void>;
}

const CadenceVolumeKeys = registerPlugin<CadenceVolumeKeysPlugin>('CadenceVolumeKeys');

export const STATUS_BAR_COLORS: Record<ThemeMode, { backgroundColor: string; style: Style }> = {
  dark: {
    backgroundColor: '#060911',
    style: Style.Dark,
  },
  light: {
    backgroundColor: '#f4f7fb',
    style: Style.Light,
  },
};

export interface NativeBridgeDeps {
  isNativePlatform: () => boolean;
  setStatusBarStyle: (options: { style: Style }) => Promise<void>;
  setStatusBarBackground: (options: { color: string }) => Promise<void>;
  impactHaptic: (options: { style: ImpactStyle }) => Promise<void>;
  vibrateWeb: (pattern: number | number[]) => void;
  addBackListener: (
    cb: (event: { canGoBack: boolean }) => void,
  ) => Promise<{ remove: () => Promise<void> }>;
  exitApp: () => Promise<void>;
  setVolumeKeysEnabled: (options: { enabled: boolean }) => Promise<void>;
}

const defaultDeps: NativeBridgeDeps = {
  isNativePlatform: () => {
    try {
      return Capacitor.isNativePlatform();
    } catch {
      return false;
    }
  },
  setStatusBarStyle: (options) => StatusBar.setStyle(options),
  setStatusBarBackground: (options) => StatusBar.setBackgroundColor(options),
  impactHaptic: (options) => Haptics.impact(options),
  vibrateWeb: (pattern) => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  },
  addBackListener: (cb) => CapApp.addListener('backButton', cb),
  exitApp: () => CapApp.exitApp(),
  setVolumeKeysEnabled: (options) => CadenceVolumeKeys.setEnabled(options),
};

export function isNativeApp(
  deps: Pick<NativeBridgeDeps, 'isNativePlatform'> = defaultDeps,
): boolean {
  return deps.isNativePlatform();
}

export async function syncNativeStatusBar(
  theme: ThemeMode,
  deps: Pick<
    NativeBridgeDeps,
    'isNativePlatform' | 'setStatusBarStyle' | 'setStatusBarBackground'
  > = defaultDeps,
): Promise<void> {
  if (!deps.isNativePlatform()) return;
  const config = STATUS_BAR_COLORS[theme];
  try {
    await Promise.all([
      deps.setStatusBarStyle({ style: config.style }),
      deps.setStatusBarBackground({ color: config.backgroundColor }),
    ]);
  } catch {
    // Ignore unsupported platform status bar calls
  }
}

export function triggerNativeHaptic(
  enabled: boolean,
  pattern: number | number[] = 18,
  deps: Pick<NativeBridgeDeps, 'isNativePlatform' | 'impactHaptic' | 'vibrateWeb'> = defaultDeps,
): void {
  if (!enabled) return;
  try {
    if (deps.isNativePlatform()) {
      const style =
        Array.isArray(pattern) || (typeof pattern === 'number' && pattern >= 25)
          ? ImpactStyle.Medium
          : ImpactStyle.Light;
      void deps.impactHaptic({ style }).catch(() => {
        // Ignore unavailable native haptics
      });
      return;
    }
    deps.vibrateWeb(pattern);
  } catch {
    // Ignore unsupported haptic APIs
  }
}

export function registerAndroidBackHandler(
  onBack: () => boolean,
  deps: Pick<NativeBridgeDeps, 'isNativePlatform' | 'addBackListener' | 'exitApp'> = defaultDeps,
): () => void {
  if (!deps.isNativePlatform()) {
    return () => {};
  }

  let disposed = false;
  let handle: { remove: () => Promise<void> } | null = null;

  void deps
    .addBackListener(() => {
      const handled = onBack();
      if (!handled) {
        void deps.exitApp().catch(() => {
          // Ignore exit errors
        });
      }
    })
    .then((listenerHandle) => {
      if (disposed) {
        void listenerHandle.remove().catch(() => {});
      } else {
        handle = listenerHandle;
      }
    })
    .catch(() => {
      // Ignore listener registration errors outside native shell
    });

  return () => {
    disposed = true;
    if (handle) {
      void handle.remove().catch(() => {});
      handle = null;
    }
  };
}

export async function setNativeVolumeKeysEnabled(
  enabled: boolean,
  deps: Pick<NativeBridgeDeps, 'isNativePlatform' | 'setVolumeKeysEnabled'> = defaultDeps,
): Promise<void> {
  if (!deps.isNativePlatform()) return;
  try {
    await deps.setVolumeKeysEnabled({ enabled });
  } catch {
    // Ignore when native plugin is unavailable
  }
}

export function extractVolumeKeyDirection(event: Event): VolumeKeyDirection | null {
  const direct = (event as Event & { direction?: unknown }).direction;
  if (direct === 'up' || direct === 'down') {
    return direct;
  }
  const detail = (event as CustomEvent<{ direction?: unknown }>).detail;
  if (detail && (detail.direction === 'up' || detail.direction === 'down')) {
    return detail.direction;
  }
  return null;
}
