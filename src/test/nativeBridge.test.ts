import test from 'node:test';
import assert from 'node:assert/strict';
import { ImpactStyle } from '@capacitor/haptics';
import { Style } from '@capacitor/status-bar';
import {
  extractVolumeKeyDirection,
  isNativeApp,
  NATIVE_VOLUME_KEY_EVENT,
  registerAndroidBackHandler,
  setNativeVolumeKeysEnabled,
  STATUS_BAR_COLORS,
  syncNativeStatusBar,
  triggerNativeHaptic,
} from '../utils/nativeBridge';

test('isNativeApp defaults to false on non-native web/node runtime', () => {
  assert.equal(isNativeApp(), false);
  assert.equal(isNativeApp({ isNativePlatform: () => true }), true);
});

test('syncNativeStatusBar syncs dark and light theme colors on native and is a no-op on web', async () => {
  const calls: Array<{ fn: string; arg: unknown }> = [];

  await syncNativeStatusBar('dark', {
    isNativePlatform: () => false,
    setStatusBarStyle: async (arg) => {
      calls.push({ fn: 'style', arg });
    },
    setStatusBarBackground: async (arg) => {
      calls.push({ fn: 'bg', arg });
    },
  });
  assert.equal(calls.length, 0);

  await syncNativeStatusBar('dark', {
    isNativePlatform: () => true,
    setStatusBarStyle: async (arg) => {
      calls.push({ fn: 'style', arg });
    },
    setStatusBarBackground: async (arg) => {
      calls.push({ fn: 'bg', arg });
    },
  });
  assert.deepEqual(calls, [
    { fn: 'style', arg: { style: Style.Dark } },
    { fn: 'bg', arg: { color: STATUS_BAR_COLORS.dark.backgroundColor } },
  ]);

  calls.length = 0;
  await syncNativeStatusBar('light', {
    isNativePlatform: () => true,
    setStatusBarStyle: async (arg) => {
      calls.push({ fn: 'style', arg });
    },
    setStatusBarBackground: async (arg) => {
      calls.push({ fn: 'bg', arg });
    },
  });
  assert.deepEqual(calls, [
    { fn: 'style', arg: { style: Style.Light } },
    { fn: 'bg', arg: { color: STATUS_BAR_COLORS.light.backgroundColor } },
  ]);
});

test('triggerNativeHaptic routes to Capacitor Haptics on native and navigator.vibrate on web', () => {
  const impacts: ImpactStyle[] = [];
  const webPatterns: Array<number | number[]> = [];

  // Disabled -> does nothing
  triggerNativeHaptic(false, 18, {
    isNativePlatform: () => true,
    impactHaptic: async ({ style }) => {
      impacts.push(style);
    },
    vibrateWeb: (p) => webPatterns.push(p),
  });
  assert.equal(impacts.length, 0);
  assert.equal(webPatterns.length, 0);

  // Native short pulse -> Light impact
  triggerNativeHaptic(true, 18, {
    isNativePlatform: () => true,
    impactHaptic: async ({ style }) => {
      impacts.push(style);
    },
    vibrateWeb: (p) => webPatterns.push(p),
  });
  // Native strong/multi pulse -> Medium impact
  triggerNativeHaptic(true, [20, 30, 20], {
    isNativePlatform: () => true,
    impactHaptic: async ({ style }) => {
      impacts.push(style);
    },
    vibrateWeb: (p) => webPatterns.push(p),
  });
  assert.deepEqual(impacts, [ImpactStyle.Light, ImpactStyle.Medium]);
  assert.equal(webPatterns.length, 0);

  // Web runtime -> calls vibrateWeb directly
  triggerNativeHaptic(true, 22, {
    isNativePlatform: () => false,
    impactHaptic: async ({ style }) => {
      impacts.push(style);
    },
    vibrateWeb: (p) => webPatterns.push(p),
  });
  assert.deepEqual(webPatterns, [22]);
});

test('registerAndroidBackHandler handles in-app back navigation and exits only when unhandled', async () => {
  const listener: { cb: ((event: { canGoBack: boolean }) => void) | null } = { cb: null };
  let removed = false;
  let exited = 0;
  let shouldHandle = true;

  const dispose = registerAndroidBackHandler(() => shouldHandle, {
    isNativePlatform: () => true,
    addBackListener: async (cb) => {
      listener.cb = cb;
      return {
        remove: async () => {
          removed = true;
        },
      };
    },
    exitApp: async () => {
      exited += 1;
    },
  });

  // Flush microtask queue so listener registration resolves
  await Promise.resolve();
  assert.ok(listener.cb);

  // Handled by app (e.g., modal closed or navigated back from Settings) -> does not exit
  listener.cb({ canGoBack: true });
  assert.equal(exited, 0);

  // Unhandled (at root Home screen) -> exits native app cleanly
  shouldHandle = false;
  listener.cb({ canGoBack: false });
  assert.equal(exited, 1);

  dispose();
  assert.equal(removed, true);
});

test('setNativeVolumeKeysEnabled toggles native Android interception and is a no-op on web', async () => {
  const states: boolean[] = [];

  await setNativeVolumeKeysEnabled(true, {
    isNativePlatform: () => false,
    setVolumeKeysEnabled: async ({ enabled }) => {
      states.push(enabled);
    },
  });
  assert.equal(states.length, 0);

  await setNativeVolumeKeysEnabled(true, {
    isNativePlatform: () => true,
    setVolumeKeysEnabled: async ({ enabled }) => {
      states.push(enabled);
    },
  });
  await setNativeVolumeKeysEnabled(false, {
    isNativePlatform: () => true,
    setVolumeKeysEnabled: async ({ enabled }) => {
      states.push(enabled);
    },
  });
  assert.deepEqual(states, [true, false]);
});

test('extractVolumeKeyDirection parses both Capacitor direct-property events and CustomEvents', () => {
  const capEvent = Object.assign(new Event(NATIVE_VOLUME_KEY_EVENT), { direction: 'up' });
  assert.equal(extractVolumeKeyDirection(capEvent), 'up');

  const customDown = new CustomEvent(NATIVE_VOLUME_KEY_EVENT, { detail: { direction: 'down' } });
  assert.equal(extractVolumeKeyDirection(customDown), 'down');

  const invalid = new CustomEvent(NATIVE_VOLUME_KEY_EVENT, { detail: { direction: 'left' } });
  assert.equal(extractVolumeKeyDirection(invalid), null);
  assert.equal(extractVolumeKeyDirection(new Event(NATIVE_VOLUME_KEY_EVENT)), null);
});
