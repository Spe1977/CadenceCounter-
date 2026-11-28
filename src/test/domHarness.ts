import { Window } from 'happy-dom';

export interface DomTestContext {
  window: Window;
  capturedBlobs: Blob[];
  revokedUrls: string[];
  downloadedFilenames: string[];
  vibrateCalls: Array<number | number[]>;
  cleanupDom: () => void;
}

const activeWindow = new Window({ url: 'http://localhost:3000/' });

function bindGlobal(name: string, value: unknown): void {
  Object.defineProperty(globalThis, name, {
    value,
    configurable: true,
    writable: true,
  });
}

// Install Happy DOM globals once at module load so React & Testing Library see a browser environment
function installWindowGlobals(win: Window): void {
  bindGlobal('window', win);
  bindGlobal('document', win.document);
  bindGlobal('HTMLElement', win.HTMLElement);
  bindGlobal('SVGElement', win.SVGElement);
  bindGlobal('Element', win.Element);
  bindGlobal('Node', win.Node);
  bindGlobal('Event', win.Event);
  bindGlobal('MouseEvent', win.MouseEvent);
  bindGlobal('KeyboardEvent', win.KeyboardEvent);
  bindGlobal('PointerEvent', win.PointerEvent ?? win.MouseEvent);
  bindGlobal('CustomEvent', win.CustomEvent);
  bindGlobal('File', win.File);
  bindGlobal('Blob', win.Blob);
  bindGlobal('localStorage', win.localStorage);
  bindGlobal('sessionStorage', win.sessionStorage);
  bindGlobal('navigator', win.navigator);
  bindGlobal('getComputedStyle', win.getComputedStyle.bind(win));
  bindGlobal('requestAnimationFrame', (cb: FrameRequestCallback) =>
    win.setTimeout(() => cb(Date.now()), 0),
  );
  bindGlobal('cancelAnimationFrame', (id: number) =>
    win.clearTimeout(id as unknown as Parameters<typeof win.clearTimeout>[0]),
  );
  bindGlobal('IS_REACT_ACT_ENVIRONMENT', true);
}

installWindowGlobals(activeWindow);

export function setupDomTest(options: { innerWidth?: number; url?: string } = {}): DomTestContext {
  const width = options.innerWidth ?? 390;
  if (options.url) {
    activeWindow.happyDOM.setURL(options.url);
  } else {
    activeWindow.happyDOM.setURL('http://localhost:3000/');
  }

  Object.defineProperty(activeWindow, 'innerWidth', {
    value: width,
    configurable: true,
    writable: true,
  });

  activeWindow.localStorage.clear();
  activeWindow.sessionStorage.clear();
  activeWindow.document.documentElement.className = '';
  activeWindow.document.documentElement.lang = 'it';
  activeWindow.document.body.innerHTML = '';

  const capturedBlobs: Blob[] = [];
  const revokedUrls: string[] = [];
  const downloadedFilenames: string[] = [];
  const vibrateCalls: Array<number | number[]> = [];

  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  const originalAnchorClick = activeWindow.HTMLAnchorElement.prototype.click;

  URL.createObjectURL = (obj: Blob | MediaSource) => {
    if (obj instanceof Blob) {
      capturedBlobs.push(obj);
    }
    return `blob:cadence-test-${capturedBlobs.length}`;
  };

  URL.revokeObjectURL = (url: string) => {
    revokedUrls.push(url);
  };

  activeWindow.HTMLAnchorElement.prototype.click = function clickSpy(this: HTMLAnchorElement) {
    if (this.download) {
      downloadedFilenames.push(this.download);
    }
  };

  Object.defineProperty(activeWindow.navigator, 'vibrate', {
    value: (pattern: number | number[]) => {
      vibrateCalls.push(pattern);
      return true;
    },
    configurable: true,
    writable: true,
  });

  return {
    window: activeWindow,
    capturedBlobs,
    revokedUrls,
    downloadedFilenames,
    vibrateCalls,
    cleanupDom: () => {
      URL.createObjectURL = originalCreateObjectURL;
      URL.revokeObjectURL = originalRevokeObjectURL;
      activeWindow.HTMLAnchorElement.prototype.click = originalAnchorClick;
      activeWindow.localStorage.clear();
      activeWindow.sessionStorage.clear();
      activeWindow.document.body.innerHTML = '';
    },
  };
}

export function dispatchPointer(
  target: EventTarget,
  type: 'pointerdown' | 'pointerup' | 'pointercancel',
  init: { clientX: number; clientY: number; pointerId?: number },
): void {
  const EventCtor = activeWindow.PointerEvent ?? activeWindow.MouseEvent;
  const event = new EventCtor(type, {
    bubbles: true,
    cancelable: true,
    clientX: init.clientX,
    clientY: init.clientY,
    pointerId: init.pointerId ?? 1,
  });
  Object.defineProperty(event, 'clientX', { value: init.clientX, configurable: true });
  Object.defineProperty(event, 'clientY', { value: init.clientY, configurable: true });
  Object.defineProperty(event, 'pointerId', { value: init.pointerId ?? 1, configurable: true });
  target.dispatchEvent(event as unknown as Event);
}
