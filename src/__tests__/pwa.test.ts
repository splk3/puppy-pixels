import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  PwaInstallController,
  PwaUpdateController,
  type BeforeInstallPromptEvent,
  cleanupDevelopmentServiceWorker,
  isIosSafari,
  isStandaloneDisplayMode,
  shouldRegisterServiceWorker,
} from '../pwa';

type InstallOutcome = 'accepted' | 'dismissed';
type InstallChoice = { outcome: InstallOutcome; platform: string };

function createPromptEvent(userChoice: Promise<InstallChoice>) {
  const prompt = vi.fn(async () => {});
  const event = Object.assign(
    new Event('beforeinstallprompt', { cancelable: true }),
    {
      platforms: ['web'],
      userChoice,
      prompt,
    },
  );
  return { event: event as BeforeInstallPromptEvent, prompt };
}

function dispatchPrompt(userChoice: Promise<InstallChoice>) {
  const prompt = createPromptEvent(userChoice);
  window.dispatchEvent(prompt.event);
  return prompt;
}

function trackInstallButtonVisibility(
  controller: PwaInstallController,
): boolean[] {
  const visibility: boolean[] = [];
  controller.subscribe((state) =>
    visibility.push(state === 'prompt-available'),
  );
  return visibility;
}

beforeEach(() => {
  const testWindow = Object.assign(new EventTarget(), {
    navigator: {} as Navigator,
    location: { href: 'http://localhost:4173/puppy-pixels/' },
    matchMedia: vi.fn(() => ({ matches: false }) as MediaQueryList),
  });
  vi.stubGlobal('window', testWindow);
  vi.stubGlobal('navigator', {
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/130.0.0.0',
    maxTouchPoints: 0,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('PWA helpers', () => {
  it('detects standalone display mode via matchMedia or navigator.standalone', () => {
    expect(
      isStandaloneDisplayMode({
        navigator: { standalone: true } as unknown as Navigator,
        matchMedia: () => ({ matches: false }) as MediaQueryList,
      }),
    ).toBe(true);

    expect(
      isStandaloneDisplayMode({
        navigator: {} as Navigator,
        matchMedia: (query) =>
          ({
            matches: query === '(display-mode: standalone)',
          }) as MediaQueryList,
      }),
    ).toBe(true);

    expect(
      isStandaloneDisplayMode({
        navigator: {} as Navigator,
        matchMedia: () => ({ matches: false }) as MediaQueryList,
      }),
    ).toBe(false);
  });

  it('detects iOS and iPadOS Safari while excluding other browsers', () => {
    const iphoneSafari =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
    const ipadDesktopUa =
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
    const iosChrome =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.0.0 Mobile/15E148 Safari/604.1';
    const androidChrome =
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';

    expect(isIosSafari(iphoneSafari, 5)).toBe(true);
    expect(isIosSafari(ipadDesktopUa, 5)).toBe(true);
    expect(isIosSafari(ipadDesktopUa, 0)).toBe(false);
    expect(isIosSafari(iosChrome, 5)).toBe(false);
    expect(isIosSafari(androidChrome, 5)).toBe(false);
  });

  it('registers service worker only on secure web origins', () => {
    const swNav = { serviceWorker: {} as ServiceWorkerContainer };

    expect(
      shouldRegisterServiceWorker(
        { protocol: 'https:', hostname: 'example.com' },
        swNav,
      ),
    ).toBe(true);
    expect(
      shouldRegisterServiceWorker(
        { protocol: 'http:', hostname: 'localhost' },
        swNav,
      ),
    ).toBe(true);
    expect(
      shouldRegisterServiceWorker(
        { protocol: 'http:', hostname: '127.0.0.1' },
        swNav,
      ),
    ).toBe(true);
    expect(
      shouldRegisterServiceWorker(
        { protocol: 'http:', hostname: '192.168.1.5' },
        swNav,
      ),
    ).toBe(false);
    expect(
      shouldRegisterServiceWorker(
        { protocol: 'capacitor:', hostname: 'localhost' },
        swNav,
      ),
    ).toBe(false);
    expect(
      shouldRegisterServiceWorker(
        { protocol: 'https:', hostname: 'example.com' },
        {},
      ),
    ).toBe(false);
  });

  it('cleans only this app scope registration and development cache', async () => {
    const appScope = 'http://localhost:4173/puppy-pixels/';
    const appRegistration = {
      scope: appScope,
      unregister: vi.fn(async () => true),
    };
    const otherRegistration = {
      scope: 'http://localhost:4173/another-app/',
      unregister: vi.fn(async () => true),
    };
    const getRegistrations = vi.fn(async () => [
      appRegistration,
      otherRegistration,
    ]);
    const swContainer = { getRegistrations };
    const devCache = `puppy-pixels-${encodeURIComponent(appScope)}-dev`;
    const cacheStorage = {
      keys: vi.fn(async () => [
        devCache,
        `puppy-pixels-${encodeURIComponent(otherRegistration.scope)}-dev`,
        'another-app-dev',
      ]),
      delete: vi.fn(async () => true),
    };
    vi.stubGlobal('navigator', { serviceWorker: swContainer });
    vi.stubGlobal('caches', cacheStorage);

    cleanupDevelopmentServiceWorker(appScope);
    await vi.waitFor(() => {
      expect(appRegistration.unregister).toHaveBeenCalledOnce();
      expect(cacheStorage.delete).toHaveBeenCalledOnce();
    });

    expect(otherRegistration.unregister).not.toHaveBeenCalled();
    expect(cacheStorage.delete).toHaveBeenCalledWith(devCache);
  });

  it('ships a valid standalone web manifest with existing icon files', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    const manifestPath = path.join(publicDir, 'manifest.webmanifest');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
      display: string;
      start_url: string;
      icons: Array<{ src: string; sizes: string; purpose?: string }>;
    };

    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toBe('./');
    expect(manifest.icons.some((i) => i.sizes === '192x192')).toBe(true);
    expect(manifest.icons.some((i) => i.sizes === '512x512')).toBe(true);
    expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true);

    for (const icon of manifest.icons) {
      const resolved = path.resolve(publicDir, icon.src);
      expect(fs.existsSync(resolved)).toBe(true);
    }
    expect(fs.existsSync(path.join(publicDir, 'sw.js'))).toBe(true);
  });
});

describe('PWA install controller', () => {
  it('prevents the browser prompt and notifies subscribers as the install action becomes available', () => {
    const controller = new PwaInstallController();
    const listener = vi.fn();
    const unsubscribe = controller.subscribe(listener);
    const visibleStates = trackInstallButtonVisibility(controller);
    const prompt = dispatchPrompt(
      Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    );

    expect(prompt.event.defaultPrevented).toBe(true);
    expect(controller.getState()).toBe('prompt-available');
    expect(listener.mock.calls.map(([state]) => state)).toEqual([
      'hidden',
      'prompt-available',
    ]);
    expect(visibleStates).toEqual([false, true]);

    unsubscribe();
    window.dispatchEvent(new Event('appinstalled'));
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('consumes the prompt, then reports an accepted install and hides the install action', async () => {
    const controller = new PwaInstallController();
    const visibility = trackInstallButtonVisibility(controller);
    let resolveChoice!: (choice: InstallChoice) => void;
    const userChoice = new Promise<InstallChoice>((resolve) => {
      resolveChoice = resolve;
    });
    const prompt = dispatchPrompt(userChoice);

    const installation = controller.triggerInstall();
    await expect(controller.triggerInstall()).resolves.toBe('unavailable');
    expect(prompt.prompt).toHaveBeenCalledTimes(1);

    resolveChoice({ outcome: 'accepted', platform: 'web' });
    await expect(installation).resolves.toBe('accepted');
    expect(controller.getState()).toBe('installed');
    expect(visibility).toEqual([false, true, false]);
    await expect(controller.triggerInstall()).resolves.toBe('unavailable');
  });

  it('returns a dismissed prompt to hidden and does not reuse the consumed event', async () => {
    const controller = new PwaInstallController();
    const visibility = trackInstallButtonVisibility(controller);
    const prompt = dispatchPrompt(
      Promise.resolve({ outcome: 'dismissed', platform: 'web' }),
    );

    await expect(controller.triggerInstall()).resolves.toBe('dismissed');
    expect(prompt.prompt).toHaveBeenCalledTimes(1);
    expect(controller.getState()).toBe('hidden');
    expect(visibility).toEqual([false, true, false]);
    await expect(controller.triggerInstall()).resolves.toBe('unavailable');
  });

  it('clears a pending prompt on appinstalled and hides the install action', async () => {
    const controller = new PwaInstallController();
    const visibility = trackInstallButtonVisibility(controller);
    const prompt = dispatchPrompt(
      Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    );

    window.dispatchEvent(new Event('appinstalled'));

    expect(controller.getState()).toBe('installed');
    expect(visibility).toEqual([false, true, false]);
    await expect(controller.triggerInstall()).resolves.toBe('unavailable');
    expect(prompt.prompt).not.toHaveBeenCalled();
  });
});

describe('PWA update controller', () => {
  function setupServiceWorkerEnv(options: {
    hasController: boolean;
    hasWaiting?: boolean;
    onLine?: boolean;
  }) {
    const swContainer = Object.assign(new EventTarget(), {
      controller: options.hasController ? ({} as ServiceWorker) : null,
      register: vi.fn(),
    });
    const update = vi.fn(async () => {});
    const registration = Object.assign(new EventTarget(), {
      waiting: options.hasWaiting ? ({} as ServiceWorker) : null,
      installing: null as ServiceWorker | null,
      update,
    }) as unknown as ServiceWorkerRegistration;
    swContainer.register.mockResolvedValue(registration);

    const testDoc = Object.assign(new EventTarget(), {
      readyState: 'complete',
      visibilityState: 'visible',
    });

    const testWindow = Object.assign(new EventTarget(), {
      location: { protocol: 'https:', hostname: 'example.com' },
      navigator: {
        serviceWorker: swContainer,
        onLine: options.onLine ?? true,
      },
      matchMedia: vi.fn(() => ({ matches: false }) as MediaQueryList),
    });

    vi.stubGlobal('window', testWindow);
    vi.stubGlobal('document', testDoc);
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/130.0.0.0',
      maxTouchPoints: 0,
      serviceWorker: swContainer,
      onLine: options.onLine ?? true,
    });

    return { swContainer, registration, update, testDoc, testWindow };
  }

  it('ignores initial service worker claim on first install, then signals updates on subsequent controllerchange without auto-reloading', async () => {
    const { swContainer } = setupServiceWorkerEnv({ hasController: false });
    const reload = vi.fn();
    const states: boolean[] = [];

    const controller = new PwaUpdateController({ reload });
    controller.subscribe((available) => states.push(available));
    await Promise.resolve();

    // First controllerchange is the initial SW claiming the page — not an update
    swContainer.controller = {} as ServiceWorker;
    swContainer.dispatchEvent(new Event('controllerchange'));
    expect(controller.isUpdateAvailable()).toBe(false);
    expect(reload).not.toHaveBeenCalled();

    // Second controllerchange is a genuine update — notify UI, do not auto-reload
    swContainer.dispatchEvent(new Event('controllerchange'));
    expect(controller.isUpdateAvailable()).toBe(true);
    expect(states).toEqual([false, true]);
    expect(reload).not.toHaveBeenCalled();

    // Only reloads when the user clicks Refresh in the menu
    controller.applyUpdate();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('exposes refresh only after a replacement controller takes over', async () => {
    const { swContainer, registration } = setupServiceWorkerEnv({
      hasController: true,
      hasWaiting: true,
    });
    const controller = new PwaUpdateController({ reload: vi.fn() });
    const states: boolean[] = [];
    controller.subscribe((available) => states.push(available));
    await Promise.resolve();

    expect(controller.isUpdateAvailable()).toBe(false);

    const installing = Object.assign(new EventTarget(), {
      state: 'installed',
    }) as ServiceWorker;
    Object.defineProperty(registration, 'installing', { value: installing });
    registration.dispatchEvent(new Event('updatefound'));
    installing.dispatchEvent(new Event('statechange'));
    expect(controller.isUpdateAvailable()).toBe(false);

    swContainer.controller = {} as ServiceWorker;
    swContainer.dispatchEvent(new Event('controllerchange'));
    expect(controller.isUpdateAvailable()).toBe(true);
    expect(states).toEqual([false, true]);
  });

  it('checks for updates on menu/visibility/online triggers and skips when offline or already updated', async () => {
    const { swContainer, update, testDoc, testWindow } = setupServiceWorkerEnv({
      hasController: true,
      onLine: true,
    });
    const reload = vi.fn();
    const controller = new PwaUpdateController({ reload });
    await Promise.resolve();

    await controller.checkForUpdate();
    expect(update).toHaveBeenCalledTimes(1);

    testDoc.dispatchEvent(new Event('visibilitychange'));
    expect(update).toHaveBeenCalledTimes(2);

    testWindow.dispatchEvent(new Event('online'));
    expect(update).toHaveBeenCalledTimes(3);

    // Offline check is a no-op
    Object.defineProperty(navigator, 'onLine', {
      value: false,
      configurable: true,
    });
    await controller.checkForUpdate();
    expect(update).toHaveBeenCalledTimes(3);

    // Once update is available, further checks are skipped
    Object.defineProperty(navigator, 'onLine', {
      value: true,
      configurable: true,
    });
    swContainer.dispatchEvent(new Event('controllerchange'));
    expect(controller.isUpdateAvailable()).toBe(true);
    await controller.checkForUpdate();
    expect(update).toHaveBeenCalledTimes(3);
  });

  it('places the subtle Update ready - Refresh button inside the main menu dialog only', () => {
    const html = fs.readFileSync(
      path.resolve(process.cwd(), 'index.html'),
      'utf8',
    );
    const menuMatch = html.match(/<dialog id="menu-dialog"[\s\S]*?<\/dialog>/);
    expect(menuMatch).not.toBeNull();
    expect(menuMatch?.[0]).toContain('id="btn-update-pwa"');
    expect(menuMatch?.[0]).toContain('Update ready - Refresh');
  });
});
