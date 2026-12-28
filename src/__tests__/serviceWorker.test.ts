import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import type {
  EmittedFile,
  OutputBundle,
  NormalizedOutputOptions,
  PluginContext,
} from 'rollup';
import { describe, expect, it, vi } from 'vitest';
import {
  devUnregisterServiceWorker,
  precacheBuildAssets,
} from '../../vite.config';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function buildWorker(
  options: { html?: string; app?: string; reverse?: boolean } = {},
) {
  const plugin = precacheBuildAssets();
  const hook = plugin.generateBundle;
  if (!hook) throw new Error('Expected generateBundle hook');
  const handler = typeof hook === 'function' ? hook : hook.handler;
  const emitted: EmittedFile[] = [];
  const entries = [
    { type: 'chunk', fileName: options.app ?? 'assets/app-abc.js' },
    { type: 'chunk', fileName: 'assets/lazy-def.js' },
    { type: 'asset', fileName: 'assets/app-ghi.css' },
    { type: 'asset', fileName: 'assets/image.png' },
    {
      type: 'asset',
      fileName: 'index.html',
      source: options.html ?? '<html>app</html>',
    },
  ];
  if (options.reverse) entries.reverse();
  handler.call(
    {
      emitFile: (file: EmittedFile) => {
        emitted.push(file);
        return 'id';
      },
    } as unknown as PluginContext,
    {} as NormalizedOutputOptions,
    Object.fromEntries(
      entries.map((entry) => [entry.fileName, entry]),
    ) as unknown as OutputBundle,
    false,
  );
  const file = emitted[0];
  if (!file || file.type !== 'asset' || typeof file.source !== 'string') {
    throw new Error('Expected emitted worker');
  }
  expect(file.fileName).toBe('sw.js');
  return file.source;
}

function worker(
  source: string,
  fetchImpl: (request: unknown) => Promise<unknown>,
) {
  const listeners: Record<string, (event: TestEvent) => void> = {};
  const cache = {
    addAll: vi.fn(async (assets: string[]) => {
      void assets;
    }),
    match: vi.fn(async (request: unknown): Promise<unknown> => {
      void request;
      return undefined;
    }),
    put: vi.fn(async (request: unknown, response: unknown) => {
      void request;
      void response;
    }),
  };
  const skipWaiting = vi.fn(async () => {});
  const claim = vi.fn(async () => {});
  const caches = {
    open: vi.fn(async (name: string) => {
      void name;
      return cache;
    }),
    keys: vi.fn(async (): Promise<string[]> => []),
    delete: vi.fn(async (name: string) => {
      void name;
      return true;
    }),
  };
  runInNewContext(source, {
    URL,
    fetch: fetchImpl,
    caches,
    self: {
      location: { origin: 'https://example.com' },
      registration: { scope: 'https://example.com/puppy-pixels/' },
      addEventListener: (
        type: string,
        listener: (event: TestEvent) => void,
      ) => {
        listeners[type] = listener;
      },
      skipWaiting,
      clients: { claim },
    },
  });
  return { listeners, cache, caches, skipWaiting, claim };
}

interface TestEvent {
  request: { method: string; url: string; mode: string };
  waitUntil: (promise: Promise<unknown>) => void;
  respondWith: (promise: Promise<unknown>) => void;
}

function dispatch(
  listener: (event: TestEvent) => void,
  request: TestEvent['request'],
) {
  let lifetime: Promise<unknown> | undefined;
  let response: Promise<unknown> | undefined;
  listener({
    request,
    waitUntil: (promise) => {
      lifetime = promise;
    },
    respondWith: (promise) => {
      response = promise;
    },
  });
  return { lifetime, response };
}

const request = (
  mode: string,
  url = 'https://example.com/puppy-pixels/assets/app-abc.js',
) => ({
  method: 'GET',
  url,
  mode,
});

describe('service worker', () => {
  it('limits the Vite development worker cleanup to its own scoped cache', async () => {
    const plugin = devUnregisterServiceWorker();
    type DevMiddleware = (
      req: { url?: string },
      res: {
        setHeader: (name: string, value: string) => void;
        end: (body: string) => void;
      },
      next: () => void,
    ) => void;
    const middleware: DevMiddleware[] = [];
    const configureServer = plugin.configureServer;
    if (!configureServer || typeof configureServer !== 'function') {
      throw new Error('Expected configureServer hook');
    }
    configureServer.call(
      {} as ThisParameterType<typeof configureServer>,
      {
        middlewares: {
          use: (handler: DevMiddleware) => middleware.push(handler),
        },
      } as unknown as Parameters<typeof configureServer>[0],
    );

    const response = { setHeader: vi.fn(), end: vi.fn() };
    middleware[0]?.({ url: '/puppy-pixels/sw.js' }, response, vi.fn());
    const source = response.end.mock.calls[0]?.[0] as string;
    expect(source).toEqual(expect.any(String));

    type ActivateEvent = { waitUntil: (promise: Promise<unknown>) => void };
    const listeners: Record<string, (event: ActivateEvent) => void> = {};
    const appScope = 'https://example.com/puppy-pixels/';
    const devCache = `puppy-pixels-${encodeURIComponent(appScope)}-dev`;
    const caches = {
      keys: vi.fn(async () => [
        devCache,
        `puppy-pixels-${encodeURIComponent('https://example.com/other/')}-dev`,
        'another-app-dev',
      ]),
      delete: vi.fn(async () => true),
    };
    const unregister = vi.fn(async () => true);
    const claim = vi.fn(async () => {});
    runInNewContext(source, {
      caches,
      self: {
        registration: { scope: appScope, unregister },
        addEventListener: (
          type: string,
          listener: (event: ActivateEvent) => void,
        ) => {
          listeners[type] = listener;
        },
        skipWaiting: vi.fn(async () => {}),
        clients: { claim },
      },
    });

    let lifetime: Promise<unknown> | undefined;
    listeners.activate?.({ waitUntil: (promise) => (lifetime = promise) });
    await lifetime;

    expect(caches.delete).toHaveBeenCalledOnce();
    expect(caches.delete).toHaveBeenCalledWith(devCache);
    expect(unregister).toHaveBeenCalledOnce();
    expect(claim).toHaveBeenCalledOnce();
  });

  it('pre-caches generated chunks and CSS with the shell during install', async () => {
    const sw = worker(buildWorker(), async () => undefined);
    const event = dispatch(sw.listeners.install, request('navigate'));
    await event.lifetime;
    expect(sw.cache.addAll).toHaveBeenCalledOnce();
    expect(Array.from(sw.cache.addAll.mock.calls[0][0])).toEqual([
      './',
      './index.html',
      './manifest.webmanifest',
      './icons/icon.svg',
      './icons/icon-192.png',
      './icons/icon-512.png',
      './icons/apple-touch-icon.png',
      './assets/app-abc.js',
      './assets/app-ghi.css',
      './assets/lazy-def.js',
    ]);
    expect(sw.skipWaiting).toHaveBeenCalledOnce();
  });

  it('uses deterministic build-specific caches, including for HTML-only changes', async () => {
    const cacheName = async (source: string) => {
      const sw = worker(source, async () => undefined);
      await dispatch(sw.listeners.install, request('navigate')).lifetime;
      return sw.caches.open.mock.calls[0][0];
    };
    const initial = await cacheName(buildWorker());
    expect(initial).toMatch(
      /^puppy-pixels-https%3A%2F%2Fexample\.com%2Fpuppy-pixels%2F-[a-f0-9]{64}$/,
    );
    expect(await cacheName(buildWorker({ reverse: true }))).toBe(initial);
    expect(await cacheName(buildWorker({ app: 'assets/app-new.js' }))).not.toBe(
      initial,
    );
    expect(
      await cacheName(buildWorker({ html: '<html>new content</html>' })),
    ).not.toBe(initial);
  });

  it('preserves old caches on install failure and deletes only prior app caches on activation', async () => {
    const sw = worker(buildWorker(), async () => undefined);
    sw.cache.addAll.mockRejectedValueOnce(new Error('offline'));
    const failed = dispatch(sw.listeners.install, request('navigate'));
    await expect(failed.lifetime).rejects.toThrow('offline');
    expect(sw.caches.delete).not.toHaveBeenCalled();
    expect(sw.skipWaiting).not.toHaveBeenCalled();
    const current = sw.caches.open.mock.calls[0][0];
    await expect(
      dispatch(sw.listeners.install, request('navigate')).lifetime,
    ).resolves.toBeUndefined();
    expect(sw.caches.delete).not.toHaveBeenCalled();
    const previous = `puppy-pixels-${encodeURIComponent('https://example.com/puppy-pixels/')}-${'a'.repeat(64)}`;
    const otherScope = `puppy-pixels-${encodeURIComponent('https://example.com/other/')}-${'a'.repeat(64)}`;
    sw.caches.keys.mockResolvedValue([
      current,
      'puppy-pixels-v1',
      previous,
      otherScope,
      'puppy-pixels-other',
      'other-app',
    ]);
    await dispatch(sw.listeners.activate, request('navigate')).lifetime;
    expect(sw.caches.delete.mock.calls.map(([name]) => name)).toEqual([
      previous,
    ]);
    expect(sw.skipWaiting).toHaveBeenCalledOnce();
    expect(sw.claim).toHaveBeenCalledOnce();
  });

  it('keeps install-time navigation HTML paired with precached assets after a failed replacement install', async () => {
    const installedHtml = { version: 'installed build' };
    const newerHtml = { version: 'new deployment' };
    const swSource = readFileSync('public/sw.js', 'utf8');
    let networkAvailable = true;
    const active = worker(swSource, async () => {
      if (networkAvailable) return newerHtml;
      throw new Error('offline');
    });
    active.cache.match.mockImplementation(async (path) =>
      path === './index.html' ? installedHtml : undefined,
    );
    await dispatch(active.listeners.install, request('navigate')).lifetime;

    const navigation = dispatch(active.listeners.fetch, request('navigate'));
    expect(await navigation.response).toBe(newerHtml);
    expect(navigation.lifetime).toBeUndefined();
    expect(active.cache.put).not.toHaveBeenCalled();

    const replacement = worker(
      buildWorker({ app: 'assets/app-new.js' }),
      async () => undefined,
    );
    replacement.cache.addAll.mockRejectedValueOnce(new Error('offline'));
    await expect(
      dispatch(replacement.listeners.install, request('navigate')).lifetime,
    ).rejects.toThrow('offline');
    expect(replacement.skipWaiting).not.toHaveBeenCalled();

    networkAvailable = false;
    const fallback = dispatch(active.listeners.fetch, request('navigate'));
    expect(await fallback.response).toBe(installedHtml);
    expect(fallback.lifetime).toBeUndefined();
    expect(active.cache.put).not.toHaveBeenCalled();
  });

  it('keeps stale revalidation and its cache write alive after returning a cached asset', async () => {
    const network = deferred<unknown>();
    const write = deferred<void>();
    const cached = {};
    const copy = {};
    const sw = worker(
      readFileSync('public/sw.js', 'utf8'),
      () => network.promise,
    );
    sw.cache.match.mockResolvedValue(cached);
    sw.cache.put.mockImplementation(() => write.promise);
    const assetRequest = request('no-cors');
    const event = dispatch(sw.listeners.fetch, assetRequest);
    expect(event.lifetime).toBeDefined();
    expect(await event.response).toBe(cached);
    let finished = false;
    void event.lifetime?.then(() => {
      finished = true;
    });
    network.resolve({ ok: true, type: 'basic', clone: () => copy });
    await vi.waitFor(() =>
      expect(sw.cache.put).toHaveBeenCalledWith(assetRequest, copy),
    );
    expect(finished).toBe(false);
    write.resolve();
    await event.lifetime;
    expect(finished).toBe(true);
  });

  it('does not let non-navigation shell requests replace install-time HTML', async () => {
    const installedHtml = { version: 'installed build' };
    const response = {
      ok: true,
      type: 'basic',
      clone: () => ({ version: 'new deployment' }),
    };
    for (const url of [
      'https://example.com/puppy-pixels/',
      'https://example.com/puppy-pixels/index.html',
    ]) {
      const sw = worker(
        readFileSync('public/sw.js', 'utf8'),
        async () => response,
      );
      sw.cache.match.mockResolvedValue(installedHtml);
      const event = dispatch(sw.listeners.fetch, request('no-cors', url));
      expect(await event.response).toBe(installedHtml);
      await event.lifetime;
      expect(sw.cache.put).not.toHaveBeenCalled();
    }
  });

  it('falls back offline and ignores cache write errors', async () => {
    const cached = {};
    const offline = worker(readFileSync('public/sw.js', 'utf8'), async () => {
      throw new Error('offline');
    });
    offline.cache.match.mockResolvedValue(cached);
    const navigation = dispatch(offline.listeners.fetch, request('navigate'));
    expect(await navigation.response).toBe(cached);
    expect(navigation.lifetime).toBeUndefined();
    const asset = dispatch(offline.listeners.fetch, request('no-cors'));
    expect(await asset.response).toBe(cached);
    await expect(asset.lifetime).resolves.toBeUndefined();

    const response = { ok: true, type: 'basic', clone: () => ({}) };
    const online = worker(
      readFileSync('public/sw.js', 'utf8'),
      async () => response,
    );
    online.cache.put.mockRejectedValue(new Error('quota'));
    const event = dispatch(online.listeners.fetch, request('no-cors'));
    expect(await event.response).toBe(response);
    await expect(event.lifetime).resolves.toBeUndefined();
  });
});
