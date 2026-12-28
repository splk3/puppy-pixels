import {
  blockedQueueKeys,
  expect,
  test,
  upload,
  uploadShortPuzzle,
  imageFile,
  resetRandom,
} from './helpers';

test('loads built assets at the Pages subpath and plays a starter', async ({
  healthyPage: page,
}) => {
  await expect(page.locator('#starter-grid button')).toHaveCount(6);
  const assets = await page
    .locator('script[src], link[rel="stylesheet"]')
    .evaluateAll((elements) =>
      elements.map((element) =>
        element instanceof HTMLScriptElement
          ? element.src
          : (element as HTMLLinkElement).href,
      ),
    );
  expect(assets.length).toBeGreaterThanOrEqual(2);
  for (const asset of assets) {
    expect(new URL(asset).pathname).toMatch(/^\/puppy-pixels\/assets\//);
  }
  await page.locator('#starter-grid button').first().click();
  await expect(page.locator('#menu-dialog')).not.toBeVisible();
  await expect(page.locator('#hud-pixels')).toHaveText('2304');
  for (const key of ['1', '2', '3', '4', '5', '6']) {
    await page.keyboard.press(key);
  }
  await expect
    .poll(async () => Number(await page.locator('#hud-pixels').textContent()))
    .toBeLessThan(2304);
  await page.getByRole('button', { name: 'Open menu', exact: true }).click();
  await expect(page.locator('#menu-dialog')).toBeVisible();
  await expect(page.locator('#btn-resume-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu-dialog')).not.toBeVisible();
  await page.getByRole('button', { name: 'Open menu', exact: true }).click();
  await page.locator('#btn-resume-menu').click();
  await expect(page.locator('#menu-dialog')).not.toBeVisible();
});

test('starter navigation scrolls only when a starter is activated', async ({
  healthyPage: page,
}) => {
  await page.locator('#starter-grid button').first().click();
  await expect(page.locator('#menu-dialog')).not.toBeVisible();
  await page.evaluate(() => {
    const trackedWindow = window as Window & { starterScrolls?: string[] };
    trackedWindow.starterScrolls = [];
    document
      .querySelectorAll<HTMLButtonElement>('#starter-nav [data-starter-btn]')
      .forEach((button) => {
        button.scrollIntoView = () => {
          trackedWindow.starterScrolls?.push(button.dataset.starterBtn ?? '');
        };
      });
  });

  const starterScrolls = () =>
    page.evaluate(
      () => (window as Window & { starterScrolls?: string[] }).starterScrolls,
    );
  await page.locator('#starter-nav [data-starter-btn]').nth(1).click();
  await expect.poll(starterScrolls).toEqual(['berry-frenchie']);
  await page.locator('#starter-nav [data-starter-btn]').nth(1).click();
  await expect.poll(starterScrolls).toEqual(['berry-frenchie']);
  await page.locator('#starter-nav [data-starter-btn]').first().click();
  await expect.poll(starterScrolls).toEqual(['berry-frenchie', 'sunny-corgi']);
  await page.getByRole('button', { name: 'Open menu', exact: true }).click();
  await expect.poll(starterScrolls).toEqual(['berry-frenchie', 'sunny-corgi']);
});

test('series selection retains keyboard focus and permits continued navigation', async ({
  healthyPage: page,
}) => {
  const tabs = page.locator('#series-tabs').getByRole('tab');
  const second = tabs.nth(1);
  const third = tabs.nth(2);
  await second.focus();
  await page.keyboard.press('Enter');
  await expect(second).toBeFocused();
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#series-heading')).toContainText('Series 2');
  await expect(
    page.locator('#starter-grid button').first(),
  ).toHaveAccessibleName('Wizard Doxie');

  await page.keyboard.press('Tab');
  await expect(third).toBeFocused();
  await page.keyboard.press('Space');
  await expect(third).toBeFocused();
  await expect(third).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#series-heading')).toContainText('Series 3');
  await expect(
    page.locator('#starter-grid button').first(),
  ).toHaveAccessibleName('Surfer Golden');

  await page.keyboard.press('Space');
  await expect(third).toBeFocused();
});

test('difficulty listbox supports keyboard navigation and restores trigger focus', async ({
  healthyPage: page,
}) => {
  const trigger = page.locator('#btn-difficulty-select');
  const normal = page.locator('[data-difficulty-option="normal"]');
  const hard = page.locator('[data-difficulty-option="hard"]');

  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(normal).toBeFocused();

  await page.keyboard.press('ArrowDown');
  await expect(hard).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(normal).toBeFocused();
  await page.keyboard.press('End');
  await expect(hard).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(hard).toHaveAttribute('aria-selected', 'true');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(hard).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
});

test('modified number shortcuts do not deploy puppies or cancel browser shortcuts', async ({
  healthyPage: page,
}) => {
  await page.locator('#starter-grid button').first().click();
  const deck = page.locator('#hud-deck');
  const before = Number(await deck.textContent());

  const defaultPrevented = await page.evaluate(async () => {
    const prevented: boolean[] = [];
    for (const modifier of ['ctrlKey', 'metaKey', 'altKey'] as const) {
      for (const key of ['1', '2', '3', '4', '5', '6']) {
        const event = new KeyboardEvent('keydown', {
          key,
          [modifier]: true,
          bubbles: true,
          cancelable: true,
        });
        window.dispatchEvent(event);
        prevented.push(event.defaultPrevented);
      }
    }
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    return prevented;
  });
  expect(defaultPrevented).toEqual(Array(18).fill(false));
  await expect(deck).toHaveText(String(before));

  await page.keyboard.press('1');
  await expect
    .poll(async () => Number(await deck.textContent()))
    .toBeLessThan(before);
  const afterPlain = Number(await deck.textContent());
  await page.evaluate(() => {
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: '2', shiftKey: true }),
    );
  });
  await expect
    .poll(async () => Number(await deck.textContent()))
    .toBeLessThan(afterPlain);
});

for (const mime of ['image/png', 'image/jpeg', 'image/webp']) {
  test(`uploads and plays ${mime}`, async ({ healthyPage: page }) => {
    await upload(page, mime);
    if (mime !== 'image/jpeg') {
      await expect(page.locator('#board-status-description')).toContainText(
        'white (#FFFFFF)',
      );
    }
    const before = Number(await page.locator('#hud-pixels').textContent());
    await page.keyboard.press('1');
    await expect
      .poll(async () => Number(await page.locator('#hud-pixels').textContent()))
      .toBeLessThan(before);
  });
}

test('composites partially transparent uploads over white', async ({
  healthyPage: page,
}) => {
  const data = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 48;
    const context = canvas.getContext('2d')!;
    context.fillStyle = 'rgba(0, 0, 0, 0.5)';
    context.fillRect(0, 0, 48, 48);
    return canvas.toDataURL('image/png');
  });
  await page.locator('#file-input').setInputFiles({
    name: 'translucent.png',
    mimeType: 'image/png',
    buffer: Buffer.from(data.split(',')[1], 'base64'),
  });
  await expect(page.locator('#menu-dialog')).not.toBeVisible();
  await expect(page.locator('#hud-pixels')).toHaveText('2304');
  await expect(page.locator('#board-status-description')).toContainText('gray');
});

test('rejects invalid files and recovers with a valid upload', async ({
  healthyPage: page,
}) => {
  await page.locator('#file-input').setInputFiles({
    name: 'bad.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('not an image'),
  });
  await expect(page.locator('#dialog-toast')).toBeVisible();
  await expect(page.locator('#dialog-toast')).toHaveText(
    'Please upload a PNG, JPG, or WebP image.',
  );
  await page.locator('#file-input').setInputFiles({
    name: 'corrupt.png',
    mimeType: 'image/png',
    buffer: Buffer.from('not an image'),
  });
  await expect(page.locator('#dialog-toast')).toContainText(
    'Could not decode this image file.',
  );
  await expect(page.locator('#menu-dialog')).toBeVisible();
  await upload(page);
});

async function deferUploadImageCallbacks(
  page: import('@playwright/test').Page,
) {
  await page.evaluate(() => {
    type DeferredImage = HTMLImageElement & {
      __deferredHandlers?: {
        onload: HTMLImageElement['onload'];
        onerror: HTMLImageElement['onerror'];
      };
    };
    type DeferredImageWindow = Window & {
      __deferredUploadImages?: DeferredImage[];
      __uploadImageDataUrl?: string;
    };
    const deferredWindow = window as DeferredImageWindow;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 48;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#2080e0';
    context.fillRect(22, 22, 4, 4);
    deferredWindow.__uploadImageDataUrl = canvas.toDataURL('image/png');
    deferredWindow.__deferredUploadImages = [];

    const srcDescriptor = Object.getOwnPropertyDescriptor(
      HTMLImageElement.prototype,
      'src',
    )!;
    Object.defineProperty(HTMLImageElement.prototype, 'src', {
      configurable: true,
      get(this: HTMLImageElement) {
        return srcDescriptor.get!.call(this);
      },
      set(this: HTMLImageElement, src: string) {
        srcDescriptor.set!.call(
          this,
          src.startsWith('blob:') ? deferredWindow.__uploadImageDataUrl! : src,
        );
      },
    });

    for (const eventName of ['load', 'error'] as const) {
      const property = eventName === 'load' ? 'onload' : 'onerror';
      Object.defineProperty(HTMLImageElement.prototype, property, {
        configurable: true,
        get(this: DeferredImage) {
          return property === 'onload'
            ? (this.__deferredHandlers?.onload ?? null)
            : (this.__deferredHandlers?.onerror ?? null);
        },
        set(this: DeferredImage, handler: HTMLImageElement[typeof property]) {
          this.__deferredHandlers ??= { onload: null, onerror: null };
          if (property === 'onload') {
            this.__deferredHandlers.onload =
              handler as HTMLImageElement['onload'];
          } else {
            this.__deferredHandlers.onerror =
              handler as HTMLImageElement['onerror'];
          }
          const pending = deferredWindow.__deferredUploadImages!;
          if (!pending.includes(this)) {
            pending.push(this);
          }
        },
      });
    }
  });
}

async function finishDeferredUpload(
  page: import('@playwright/test').Page,
  index: number,
  outcome: 'success' | 'error',
) {
  await page.evaluate(
    ({ index, outcome }) => {
      type DeferredImage = HTMLImageElement & {
        __deferredHandlers?: {
          onload: HTMLImageElement['onload'];
          onerror: HTMLImageElement['onerror'];
        };
      };
      const image = (
        window as Window & { __deferredUploadImages?: DeferredImage[] }
      ).__deferredUploadImages?.[index];
      if (outcome === 'success') {
        image?.__deferredHandlers?.onload?.call(image, new Event('load'));
      } else {
        image?.__deferredHandlers?.onerror?.call(image, new Event('error'));
      }
    },
    { index, outcome },
  );
}

for (const outcome of ['success', 'error'] as const) {
  test(`ignores an obsolete upload ${outcome} after selecting a starter`, async ({
    healthyPage: page,
  }) => {
    await deferUploadImageCallbacks(page);
    await page.locator('#file-input').setInputFiles(await imageFile(page));
    await expect
      .poll(() =>
        page.evaluate(() => {
          const image = (
            window as Window & { __deferredUploadImages?: HTMLImageElement[] }
          ).__deferredUploadImages?.[0];
          return Boolean(image?.complete && image.naturalWidth > 0);
        }),
      )
      .toBe(true);

    await page.locator('#starter-grid button').nth(1).click();
    const selectedPixels = await page.locator('#hud-pixels').textContent();
    await page.getByRole('button', { name: 'Open menu', exact: true }).click();
    const selectedToast = await page.locator('#dialog-toast').textContent();
    const gameplayToast = await page.locator('#toast').textContent();

    await finishDeferredUpload(page, 0, outcome);

    await page.waitForTimeout(100);
    await expect(page.locator('#dialog-toast')).toHaveText(selectedToast!);
    await expect(page.locator('#toast')).toHaveText(gameplayToast!);
    await expect(page.locator('#hud-pixels')).toHaveText(selectedPixels!);
    await expect(page.locator('#menu-dialog')).toBeVisible();
  });
}

test('a newer upload supersedes an earlier pending image', async ({
  healthyPage: page,
}) => {
  await deferUploadImageCallbacks(page);
  const firstFile = await imageFile(page);
  await page
    .locator('#file-input')
    .setInputFiles({ ...firstFile, name: 'older.png' });
  await expect
    .poll(() =>
      page.evaluate(() => {
        const images = (
          window as Window & { __deferredUploadImages?: HTMLImageElement[] }
        ).__deferredUploadImages;
        const image = images?.[0];
        return Boolean(image?.complete && image.naturalWidth > 0);
      }),
    )
    .toBe(true);

  const secondFile = await imageFile(page);
  await page
    .locator('#file-input')
    .setInputFiles({ ...secondFile, name: 'newer.png' });
  await expect
    .poll(() =>
      page.evaluate(() => {
        const images = (
          window as Window & { __deferredUploadImages?: HTMLImageElement[] }
        ).__deferredUploadImages;
        const image = images?.[1];
        return Boolean(image?.complete && image.naturalWidth > 0);
      }),
    )
    .toBe(true);

  await finishDeferredUpload(page, 1, 'success');
  await expect(page.locator('#menu-dialog')).not.toBeVisible();
  await expect(page.locator('#toast')).toContainText('newer');
  await finishDeferredUpload(page, 0, 'error');
  await page.waitForTimeout(100);
  await expect(page.locator('#toast')).toContainText('newer');
  await expect(page.locator('#hud-pixels')).toHaveText('2304');
});

test('serves the first offline reload from the installed service worker', async ({
  page,
  context,
}) => {
  await page.goto('./');
  await expect(page.locator('#menu-dialog')).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });

  try {
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('#starter-grid button')).toHaveCount(6);
    await page.locator('#starter-grid button').first().click();
    await expect(page.locator('#menu-dialog')).not.toBeVisible();
    await expect
      .poll(async () => Number(await page.locator('#hud-pixels').textContent()))
      .toBeGreaterThan(0);
  } finally {
    await context.setOffline(false);
  }
});

test('drops an image and clears the drop overlay', async ({
  healthyPage: page,
}) => {
  const file = await imageFile(page);
  const transfer = await page.evaluateHandle(
    ({ bytes, mimeType, name }) => {
      const transfer = new DataTransfer();
      transfer.items.add(
        new File([new Uint8Array(bytes)], name, { type: mimeType }),
      );
      return transfer;
    },
    { bytes: [...file.buffer], mimeType: file.mimeType, name: file.name },
  );
  await page
    .locator('body')
    .dispatchEvent('dragenter', { dataTransfer: transfer });
  await expect(page.locator('#drop-overlay')).toBeVisible();
  await page
    .locator('body')
    .dispatchEvent('dragover', { dataTransfer: transfer });
  await page.locator('body').dispatchEvent('drop', { dataTransfer: transfer });
  await expect(page.locator('#drop-overlay')).not.toBeVisible();
  await expect(page.locator('#menu-dialog')).not.toBeVisible();
  await expect(page.locator('#hud-pixels')).toHaveText('2304');
  await transfer.dispose();
});

test('wins through gameplay, replays the same puzzle, and returns to menu', async ({
  healthyPage: page,
}) => {
  await uploadShortPuzzle(page);
  for (const key of ['1', '2', '3']) await page.keyboard.press(key);
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('#hud-pixels')).toHaveText('0');
  await expect(page.locator('#win-pixels')).toHaveText('48');
  await expect(page.locator('#win-puppies')).toHaveText('3');
  await resetRandom(page);
  await page.locator('#btn-win-replay').click();
  await expect(page.locator('#win-dialog')).not.toBeVisible();
  await expect(page.locator('#hud-pixels')).toHaveText('48');
  for (const key of ['1', '2', '3']) await page.keyboard.press(key);
  await expect(page.locator('#win-dialog')).toBeVisible();
  await page.locator('#btn-win-menu').click();
  await expect(page.locator('#menu-dialog')).toBeVisible();
  await expect(page.locator('#btn-resume-menu')).toBeHidden();
});

test('reaches a real stalemate and retries the same layered puzzle', async ({
  healthyPage: page,
}) => {
  await upload(page, 'image/png', true);
  for (const key of blockedQueueKeys()) {
    await page.keyboard.press(key);
  }
  await expect(page.locator('#gameover-dialog')).toBeVisible();
  await expect(page.locator('#gameover-progress')).toHaveText('0%');
  await resetRandom(page);
  await page.locator('#btn-gameover-retry').click();
  await expect(page.locator('#gameover-dialog')).not.toBeVisible();
  await expect(page.locator('#hud-pixels')).toHaveText('2304');
  for (const key of blockedQueueKeys()) {
    await page.keyboard.press(key);
  }
  await expect(page.locator('#gameover-dialog')).toBeVisible();
  await page.locator('#btn-gameover-menu').click();
  await expect(page.locator('#menu-dialog')).toBeVisible();
  await expect(page.locator('#btn-resume-menu')).toBeHidden();
  await expect(page.locator('#gameover-dialog')).not.toBeVisible();
});

test('Escape from terminal dialogs returns to menu without Resume', async ({
  healthyPage: page,
}) => {
  await uploadShortPuzzle(page);
  for (const key of ['1', '2', '3']) await page.keyboard.press(key);
  await expect(page.locator('#win-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu-dialog')).toBeVisible();
  await expect(page.locator('#btn-resume-menu')).toBeHidden();

  await upload(page, 'image/png', true);
  for (const key of blockedQueueKeys()) {
    await page.keyboard.press(key);
  }
  await expect(page.locator('#gameover-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu-dialog')).toBeVisible();
  await expect(page.locator('#btn-resume-menu')).toBeHidden();
});
