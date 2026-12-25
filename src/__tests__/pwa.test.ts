import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  isIosSafari,
  isStandaloneDisplayMode,
  shouldRegisterServiceWorker,
} from '../pwa';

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
          ({ matches: query === '(display-mode: standalone)' }) as MediaQueryList,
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
      shouldRegisterServiceWorker({ protocol: 'https:', hostname: 'example.com' }, swNav),
    ).toBe(true);
    expect(
      shouldRegisterServiceWorker({ protocol: 'http:', hostname: 'localhost' }, swNav),
    ).toBe(true);
    expect(
      shouldRegisterServiceWorker({ protocol: 'http:', hostname: '127.0.0.1' }, swNav),
    ).toBe(true);
    expect(
      shouldRegisterServiceWorker({ protocol: 'http:', hostname: '192.168.1.5' }, swNav),
    ).toBe(false);
    expect(
      shouldRegisterServiceWorker({ protocol: 'capacitor:', hostname: 'localhost' }, swNav),
    ).toBe(false);
    expect(
      shouldRegisterServiceWorker({ protocol: 'https:', hostname: 'example.com' }, {}),
    ).toBe(false);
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
