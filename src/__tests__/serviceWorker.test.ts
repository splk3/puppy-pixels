import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import type { EmittedFile, OutputBundle, NormalizedOutputOptions, PluginContext } from 'rollup';
import { describe, expect, it, vi } from 'vitest';
import { precacheBuildAssets } from '../../vite.config';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function buildWorker() {
  const plugin = precacheBuildAssets();
  const hook = plugin.generateBundle;
  if (typeof hook !== 'function') throw new Error('Expected generateBundle hook');
  const emitted: EmittedFile[] = [];
  hook.call(
    { emitFile: (file: EmittedFile) => { emitted.push(file); return 'id'; } } as unknown as PluginContext,
    {} as NormalizedOutputOptions,
    {
      'assets/app-abc.js': { type: 'chunk', fileName: 'assets/app-abc.js' },
      'assets/lazy-def.js': { type: 'chunk', fileName: 'assets/lazy-def.js' },
      'assets/app-ghi.css': { type: 'asset', fileName: 'assets/app-ghi.css' },
      'assets/image.png': { type: 'asset', fileName: 'assets/image.png' },
    } as unknown as OutputBundle,
    false,
  );
  const file = emitted[0];
  if (!file || file.type !== 'asset' || typeof file.source !== 'string') {
    throw new Error('Expected emitted worker');
  }
  expect(file.fileName).toBe('sw.js');
  return file.source;
}

function worker(source: string, fetchImpl: (request: unknown) => Promise<unknown>) {
  const listeners: Record<string, (event: TestEvent) => void> = {};
  const cache = {
    addAll: vi.fn(async (_assets: string[]) => {}),
    match: vi.fn(async (_request: unknown): Promise<unknown> => undefined),
    put: vi.fn(async (_request: unknown, _response: unknown) => {}),
  };
  const skipWaiting = vi.fn(async () => {});
  runInNewContext(source, {
    URL,
    fetch: fetchImpl,
    caches: { open: async () => cache },
    self: {
      location: { origin: 'https://example.com' },
      addEventListener: (type: string, listener: (event: TestEvent) => void) => {
        listeners[type] = listener;
      },
      skipWaiting,
    },
  });
  return { listeners, cache, skipWaiting };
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
    waitUntil: (promise) => { lifetime = promise; },
    respondWith: (promise) => { response = promise; },
  });
  return { lifetime, response };
}

const request = (mode: string) => ({
  method: 'GET',
  url: 'https://example.com/puppy-pixels/assets/app-abc.js',
  mode,
});

describe('service worker', () => {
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

  it('keeps a navigation cache write alive without delaying its response', async () => {
    const copy = {};
    const response = { ok: true, clone: () => copy };
    const write = deferred<void>();
    const sw = worker(readFileSync('public/sw.js', 'utf8'), async () => response);
    sw.cache.put.mockImplementation(() => write.promise);
    const event = dispatch(sw.listeners.fetch, request('navigate'));
    expect(event.lifetime).toBeDefined();
    expect(await event.response).toBe(response);
    let finished = false;
    void event.lifetime?.then(() => { finished = true; });
    await Promise.resolve();
    expect(finished).toBe(false);
    expect(sw.cache.put).toHaveBeenCalledWith('./index.html', copy);
    write.resolve();
    await event.lifetime;
    expect(finished).toBe(true);
  });

  it('keeps stale revalidation and its cache write alive after returning a cached asset', async () => {
    const network = deferred<unknown>();
    const write = deferred<void>();
    const cached = {};
    const copy = {};
    const sw = worker(readFileSync('public/sw.js', 'utf8'), () => network.promise);
    sw.cache.match.mockResolvedValue(cached);
    sw.cache.put.mockImplementation(() => write.promise);
    const assetRequest = request('no-cors');
    const event = dispatch(sw.listeners.fetch, assetRequest);
    expect(event.lifetime).toBeDefined();
    expect(await event.response).toBe(cached);
    let finished = false;
    void event.lifetime?.then(() => { finished = true; });
    network.resolve({ ok: true, type: 'basic', clone: () => copy });
    await vi.waitFor(() => expect(sw.cache.put).toHaveBeenCalledWith(assetRequest, copy));
    expect(finished).toBe(false);
    write.resolve();
    await event.lifetime;
    expect(finished).toBe(true);
  });

  it('falls back offline and ignores cache write errors', async () => {
    const cached = {};
    const offline = worker(readFileSync('public/sw.js', 'utf8'), async () => {
      throw new Error('offline');
    });
    offline.cache.match.mockResolvedValue(cached);
    const navigation = dispatch(offline.listeners.fetch, request('navigate'));
    expect(await navigation.response).toBe(cached);
    await expect(navigation.lifetime).resolves.toBeUndefined();
    const asset = dispatch(offline.listeners.fetch, request('no-cors'));
    expect(await asset.response).toBe(cached);
    await expect(asset.lifetime).resolves.toBeUndefined();

    const response = { ok: true, clone: () => ({}) };
    const online = worker(readFileSync('public/sw.js', 'utf8'), async () => response);
    online.cache.put.mockRejectedValue(new Error('quota'));
    const event = dispatch(online.listeners.fetch, request('navigate'));
    expect(await event.response).toBe(response);
    await expect(event.lifetime).resolves.toBeUndefined();
  });
});
