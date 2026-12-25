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

export function registerServiceWorker(): void {
  if (typeof window === 'undefined' || !shouldRegisterServiceWorker()) {
    return;
  }

  const register = () => {
    void navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .catch(() => {
        // Service worker registration is progressive enhancement; ignore errors.
      });
  };

  if (document.readyState === 'complete') {
    register();
  } else {
    window.addEventListener('load', register, { once: true });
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
