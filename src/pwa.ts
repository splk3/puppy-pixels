export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export type PwaInstallState =
  'hidden' | 'prompt-available' | 'ios-instructions' | 'installed';

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export function isStandaloneDisplayMode(
  win: Pick<Window, 'matchMedia' | 'navigator'> = window,
): boolean {
  const nav = win.navigator as NavigatorWithStandalone;
  if (nav.standalone === true) {
    return true;
  }
  if (typeof win.matchMedia === 'function') {
    return win.matchMedia('(display-mode: standalone)').matches;
  }
  return false;
}

export function isIosSafari(
  userAgent: string = navigator.userAgent,
  maxTouchPoints: number = navigator.maxTouchPoints ?? 0,
): boolean {
  const isIosDevice =
    /iPad|iPhone|iPod/i.test(userAgent) ||
    (/Macintosh/i.test(userAgent) && maxTouchPoints > 1);
  if (!isIosDevice) {
    return false;
  }
  // Exclude third-party iOS browsers (Chrome, Firefox, Edge, Opera) that use WebKit
  const isOtherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/i.test(userAgent);
  const isSafari = /Safari/i.test(userAgent);
  return isSafari && !isOtherBrowser;
}

export function shouldRegisterServiceWorker(
  loc: Pick<Location, 'protocol' | 'hostname'> = window.location,
  nav: Pick<Navigator, 'serviceWorker'> | Partial<Navigator> = navigator,
): boolean {
  if (!('serviceWorker' in nav) || !nav.serviceWorker) {
    return false;
  }
  if (loc.protocol === 'https:') {
    return true;
  }
  return (
    loc.protocol === 'http:' &&
    (loc.hostname === 'localhost' || loc.hostname === '127.0.0.1')
  );
}

export function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined') {
    return Promise.resolve(null);
  }

  // Never register the precaching service worker during Vite dev server runs;
  // clean up any previously registered dev worker and its stale caches.
  const mode = (import.meta as ImportMeta & { env?: { MODE?: string } }).env
    ?.MODE;
  if (mode === 'development') {
    if ('serviceWorker' in navigator && navigator.serviceWorker) {
      void navigator.serviceWorker
        .getRegistrations?.()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())))
        .catch(() => {});
    }
    if (typeof caches !== 'undefined') {
      void caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.endsWith('-dev'))
              .map((k) => caches.delete(k)),
          ),
        )
        .catch(() => {});
    }
    return Promise.resolve(null);
  }

  if (!shouldRegisterServiceWorker()) {
    return Promise.resolve(null);
  }

  const register = () =>
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .catch(() => null);

  if (typeof document === 'undefined' || document.readyState === 'complete') {
    return register();
  }

  return new Promise((resolve) => {
    window.addEventListener(
      'load',
      () => {
        void register().then(resolve);
      },
      { once: true },
    );
  });
}

export interface PwaUpdateControllerOptions {
  registrationPromise?: Promise<ServiceWorkerRegistration | null>;
  reload?: () => void;
}

export class PwaUpdateController {
  private updateAvailable = false;
  private registration: ServiceWorkerRegistration | null = null;
  private registrationPromise: Promise<ServiceWorkerRegistration | null> | null =
    null;
  private hadController = false;
  private readonly reload: () => void;
  private readonly listeners = new Set<(available: boolean) => void>();

  constructor(options: PwaUpdateControllerOptions = {}) {
    this.reload =
      options.reload ??
      (() => {
        if (typeof window !== 'undefined') {
          window.location.reload();
        }
      });

    if (typeof window === 'undefined' || !shouldRegisterServiceWorker()) {
      return;
    }

    const sw = navigator.serviceWorker;
    this.hadController = Boolean(sw.controller);

    sw.addEventListener('controllerchange', () => {
      if (this.hadController) {
        this.setUpdateAvailable(true);
      } else {
        this.hadController = true;
      }
    });

    const regPromise = options.registrationPromise ?? registerServiceWorker();
    this.registrationPromise = regPromise.then((registration) => {
      if (!registration) {
        return null;
      }
      this.registration = registration;
      if (this.hadController && registration.waiting) {
        this.setUpdateAvailable(true);
      }
      registration.addEventListener?.('updatefound', () => {
        const installing = registration.installing;
        if (!installing) {
          return;
        }
        installing.addEventListener?.('statechange', () => {
          if (
            installing.state === 'installed' &&
            Boolean(navigator.serviceWorker.controller)
          ) {
            this.setUpdateAvailable(true);
          }
        });
      });
      return registration;
    });

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          void this.checkForUpdate();
        }
      });
    }

    window.addEventListener('online', () => {
      void this.checkForUpdate();
    });
  }

  private setUpdateAvailable(next: boolean): void {
    if (this.updateAvailable === next) {
      return;
    }
    this.updateAvailable = next;
    for (const listener of this.listeners) {
      listener(next);
    }
  }

  isUpdateAvailable(): boolean {
    return this.updateAvailable;
  }

  subscribe(listener: (available: boolean) => void): () => void {
    this.listeners.add(listener);
    listener(this.updateAvailable);
    return () => {
      this.listeners.delete(listener);
    };
  }

  async checkForUpdate(): Promise<void> {
    if (this.updateAvailable) {
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return;
    }
    const registration =
      this.registration ??
      (this.registrationPromise ? await this.registrationPromise : null);
    if (!registration || this.updateAvailable) {
      return;
    }
    try {
      await registration.update();
    } catch {
      // Ignore transient offline or network update-check failures.
    }
  }

  applyUpdate(): void {
    if (!this.updateAvailable) {
      return;
    }
    this.reload();
  }
}

export class PwaInstallController {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private state: PwaInstallState;
  private readonly listeners = new Set<(state: PwaInstallState) => void>();

  constructor() {
    this.state = this.computeInitialState();
    this.bindEvents();
  }

  private computeInitialState(): PwaInstallState {
    if (typeof window === 'undefined') {
      return 'hidden';
    }
    if (isStandaloneDisplayMode(window)) {
      return 'installed';
    }
    if (isIosSafari()) {
      return 'ios-instructions';
    }
    return 'hidden';
  }

  private setState(next: PwaInstallState): void {
    if (this.state === next) {
      return;
    }
    this.state = next;
    for (const listener of this.listeners) {
      listener(next);
    }
  }

  private bindEvents(): void {
    if (typeof window === 'undefined') {
      return;
    }

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferredPrompt = event as BeforeInstallPromptEvent;
      if (!isStandaloneDisplayMode(window)) {
        this.setState('prompt-available');
      }
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.setState('installed');
    });
  }

  getState(): PwaInstallState {
    return this.state;
  }

  subscribe(listener: (state: PwaInstallState) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  async triggerInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    if (!this.deferredPrompt) {
      return 'unavailable';
    }
    const promptEvent = this.deferredPrompt;
    this.deferredPrompt = null;

    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      this.setState('installed');
    } else {
      this.setState('hidden');
    }
    return outcome;
  }
}
