import {
  expect,
  resetRandom,
  tapQueue,
  test,
  upload,
  uploadShortPuzzle,
} from './helpers';
import { computePlayfieldLayout } from '../src/renderer/layout';

test('PWA install button follows the browser prompt lifecycle', async ({
  healthyPage: page,
}) => {
  const installButton = page.locator('#btn-install-pwa');
  await expect(installButton).toBeHidden();

  const wasPrevented = await page.evaluate(() => {
    const event = Object.assign(
      new Event('beforeinstallprompt', { cancelable: true }),
      {
        platforms: ['web'],
        userChoice: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
        prompt: () => {
          (
            window as Window & { installPromptCalls?: number }
          ).installPromptCalls =
            ((window as Window & { installPromptCalls?: number })
              .installPromptCalls ?? 0) + 1;
          return Promise.resolve();
        },
      },
    );
    window.dispatchEvent(event);
    return event.defaultPrevented;
  });

  expect(wasPrevented).toBe(true);
  await expect(installButton).toBeVisible();
  await installButton.click();
  await expect(installButton).toBeHidden();
  expect(
    await page.evaluate(
      () =>
        (window as Window & { installPromptCalls?: number }).installPromptCalls,
    ),
  ).toBe(1);
});

test('HUD counters remain readable without live announcements', async ({
  healthyPage: page,
}) => {
  await uploadShortPuzzle(page);

  const pixels = page.locator('#hud-pixels');
  const deck = page.locator('#hud-deck');
  const counters = pixels.locator('..').locator('..');
  await expect(counters).toContainText('Pixels remaining: 48');
  await expect(counters).toContainText(
    'Puppies remaining in deck and queue: 3',
  );
  for (const counter of [pixels, deck]) {
    expect(
      await counter.evaluate((element) =>
        element.closest(
          '[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"]',
        ),
      ),
    ).toBeNull();
  }
  for (const id of ['board-status-announcements', 'toast', 'dialog-toast']) {
    await expect(page.locator(`#${id}`)).toHaveAttribute('role', 'status');
    await expect(page.locator(`#${id}`)).toHaveAttribute('aria-live', 'polite');
  }

  const firstButton = page.locator('#accessible-queue-0');
  await firstButton.focus();
  await firstButton.press('Enter');
  await expect(page.locator('#board-status-announcements')).toContainText(
    'Queue updated:',
  );
  await page.locator('#accessible-queue-1').press('Enter');
  await page.locator('#accessible-queue-2').press('Enter');
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(pixels).toHaveText('0');
  await expect(deck).toHaveText('0');
  await resetRandom(page);
  await page.locator('#btn-win-replay').click();
  await expect(counters).toContainText('Pixels remaining: 48');
  await expect(counters).toContainText(
    'Puppies remaining in deck and queue: 3',
  );
});

test('transparent uploads have a playable white background on mobile', async ({
  healthyPage: page,
}) => {
  await upload(page);
  await expect(page.locator('#board-status-description')).toContainText(
    'white (#FFFFFF)',
  );
  const whiteSlot = await page
    .locator('#accessible-queue-controls button')
    .evaluateAll((buttons) =>
      buttons.findIndex((button) =>
        button.textContent?.includes('white (#FFFFFF)'),
      ),
    );
  expect(whiteSlot).toBeGreaterThanOrEqual(0);
  await tapQueue(page, whiteSlot);
  await expect
    .poll(async () => Number(await page.locator('#hud-pixels').textContent()))
    .toBeLessThan(2304);
});

test('accessible queue buttons track the board and deploy from the keyboard', async ({
  healthyPage: page,
}) => {
  await upload(page, 'image/png', true);

  const description = page.locator('#board-status-description');
  await expect(description).toContainText('Puzzle: fixture.');
  await expect(description).toContainText('Queue slot 1: palette color');
  await expect(description).toContainText('capacity pixels remaining');
  await expect(description).toContainText('Exposed target colors:');

  const queue = page.locator('#accessible-queue-controls');
  const firstButton = queue.getByRole('button').first();
  await expect(queue.getByRole('button')).toHaveCount(6);
  await expect(firstButton).toBeEnabled();
  expect(await firstButton.getAttribute('aria-label')).toMatch(
    /palette color \d+, .+ \(#[0-9A-F]{6}\).* \d+ of \d+ capacity pixels remaining\./,
  );

  await firstButton.focus();
  await expect(firstButton).toBeFocused();
  await expect
    .poll(() => queue.evaluate((element) => getComputedStyle(element).clipPath))
    .toBe('none');
  await firstButton.press('Enter');
  await expect(page.locator('#board-status-announcements')).toContainText(
    'Queue updated:',
  );

  await page.evaluate(() => {
    for (let index = 0; index < 6; index++) {
      const button = document.getElementById(
        `accessible-queue-${index}`,
      ) as HTMLButtonElement;
      button.click();
    }
  });
  await expect
    .poll(() => queue.locator('button[aria-disabled="true"]').count())
    .toBe(6);
  expect(
    await firstButton.evaluate((button: HTMLButtonElement) => button.disabled),
  ).toBe(false);
  await expect(firstButton).toBeFocused();

  await page.locator('#btn-menu').click();
  await expect(page.locator('#menu-dialog')).toBeVisible();
  await expect(queue.locator('button')).toHaveCount(6);
  for (const button of await queue.locator('button').all()) {
    await expect(button).toBeDisabled();
  }
});

test('allows zoom outside the canvas while preserving touch controls', async ({
  healthyPage: page,
}) => {
  const viewport = await page
    .locator('meta[name="viewport"]')
    .getAttribute('content');
  expect(viewport).not.toMatch(/maximum-scale|user-scalable\s*=\s*no/i);

  const touchActions = await page.evaluate(() => {
    const action = (selector: string) =>
      getComputedStyle(document.querySelector(selector)!).touchAction;
    return {
      html: action('html'),
      body: action('body'),
      playfield: action('#playfield'),
      canvas: action('#game-canvas'),
      navigation: action('#starter-nav'),
      dialog: action('#menu-dialog'),
    };
  });
  expect(touchActions.html).toBe('auto');
  expect(touchActions.body).toBe('auto');
  expect(touchActions.playfield).toBe('auto');
  expect(touchActions.canvas).toBe('none');
  expect(touchActions.navigation).toContain('pan-x');
  expect(touchActions.navigation).toContain('pinch-zoom');
  expect(touchActions.dialog).toContain('pan-y');
  expect(touchActions.dialog).toContain('pinch-zoom');
});

for (const viewport of [
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 412, height: 915 },
  { width: 915, height: 412 },
]) {
  test(`touch gameplay and dialogs at ${viewport.width}x${viewport.height}`, async ({
    healthyPage: page,
  }) => {
    await page.setViewportSize(viewport);
    await uploadShortPuzzle(page);
    const canvas = page.locator('#game-canvas');
    await expect
      .poll(async () => (await canvas.boundingBox())?.width)
      .toBeGreaterThan(0);
    const geometry = await page.evaluate(() => {
      const canvas = document.getElementById(
        'game-canvas',
      ) as HTMLCanvasElement;
      const rect = canvas.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height,
        right: rect.right,
        bottom: rect.bottom,
        bufferWidth: canvas.width,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
      };
    });
    expect(geometry.height).toBeGreaterThan(0);
    expect(geometry.bufferWidth).toBeGreaterThanOrEqual(geometry.width);
    expect(geometry.right).toBeLessThanOrEqual(geometry.viewportWidth + 1);
    expect(geometry.bottom).toBeLessThanOrEqual(geometry.viewportHeight + 1);
    expect(geometry.scrollWidth).toBeLessThanOrEqual(
      geometry.viewportWidth + 1,
    );
    expect(geometry.scrollHeight).toBeLessThanOrEqual(
      geometry.viewportHeight + 1,
    );
    await tapQueue(page, 0);
    await tapQueue(page, 1);
    await tapQueue(page, 2);
    await expect(page.locator('#win-dialog')).toBeVisible();
    await expect(page.locator('#hud-pixels')).toHaveText('0');
    await resetRandom(page);
    await page.locator('#btn-win-replay').tap();
    await expect(page.locator('#hud-pixels')).toHaveText('48');
    await page.getByRole('button', { name: 'Open menu', exact: true }).tap();
    await expect(page.locator('#menu-dialog')).toBeVisible();
    await page.locator('#btn-resume-menu').tap();
    await expect(page.locator('#menu-dialog')).not.toBeVisible();
  });
}

test('fits the menu on short phones and keeps all series reachable', async ({
  healthyPage: page,
}) => {
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 360, height: 640 },
    { width: 412, height: 800 },
    { width: 412, height: 915 },
  ]) {
    await page.setViewportSize(viewport);
    const panel = page.locator('#menu-dialog > div');
    await expect
      .poll(() =>
        panel.evaluate(
          (element) => element.scrollHeight - element.clientHeight,
        ),
      )
      .toBeLessThanOrEqual(1);
    const bounds = await panel.evaluate((element) => {
      const panelRect = element.getBoundingClientRect();
      const uploadRect = document
        .getElementById('btn-upload-menu')!
        .getBoundingClientRect();
      return { panelBottom: panelRect.bottom, uploadBottom: uploadRect.bottom };
    });
    expect(bounds.uploadBottom).toBeLessThanOrEqual(bounds.panelBottom);
  }

  await page.setViewportSize({ width: 360, height: 640 });
  await page.getByRole('tab', { name: /Valentine/ }).click();
  await expect(page.locator('#series-heading')).toContainText('Valentine');
  await page.locator('#btn-difficulty-select').click();
  await expect(page.getByRole('option', { name: /Hard/ })).toBeVisible();
  await page.setViewportSize({ width: 915, height: 320 });
  const panel = page.locator('#menu-dialog > div');
  await expect
    .poll(() =>
      panel.evaluate((element) => element.scrollHeight - element.clientHeight),
    )
    .toBeGreaterThan(0);
  const tabs = page.locator('#series-tabs');
  await expect
    .poll(() =>
      tabs.evaluate((element) => element.scrollHeight - element.clientHeight),
    )
    .toBeLessThanOrEqual(1);
  await page.keyboard.press('Escape');
  await page.getByRole('tab', { name: /Series 1/ }).click();
  await expect(page.locator('#series-heading')).toContainText('Series 1');
  await page.locator('#btn-upload-menu').scrollIntoViewIfNeeded();
  await expect(page.locator('#btn-upload-menu')).toBeInViewport();
});

test('keeps the queue tray visible and tappable on phone viewports', async ({
  healthyPage: page,
}) => {
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 412, height: 800 },
    { width: 915, height: 412 },
  ]) {
    await page.setViewportSize(viewport);
    const canvas = page.locator('#game-canvas');
    await expect
      .poll(() =>
        canvas.evaluate((element) => {
          const playfield = element.parentElement!;
          return (
            playfield.getBoundingClientRect().height -
            parseFloat(getComputedStyle(playfield).paddingBottom) -
            element.getBoundingClientRect().height
          );
        }),
      )
      .toBeCloseTo(0, 1);
    const box = (await canvas.boundingBox())!;
    const layout = computePlayfieldLayout(
      Math.round(box.width),
      Math.round(box.height),
    );
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    expect(layout.queueTrayY + layout.queueTrayHeight).toBeLessThanOrEqual(
      layout.canvasHeight,
    );
    expect(
      layout.queueSlots.every(
        (slot) => slot.y + slot.height <= layout.canvasHeight,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 412, height: 800 });
  await uploadShortPuzzle(page);
  await tapQueue(page, 0);
  await tapQueue(page, 1);
  await tapQueue(page, 2);
  await expect(page.locator('#win-dialog')).toBeVisible();
});

test('maps queue taps to the rendered canvas on a short viewport', async ({
  healthyPage: page,
}) => {
  await page.setViewportSize({ width: 915, height: 320 });
  await uploadShortPuzzle(page);
  const canvas = page.locator('#game-canvas');
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  const layout = computePlayfieldLayout(
    Math.round(box!.width),
    Math.round(box!.height),
  );
  expect(layout.canvasHeight).toBeGreaterThan(box!.height);
  const slot = layout.queueSlots[0];
  await page.touchscreen.tap(
    box!.x + (slot.centerX / layout.canvasWidth) * box!.width,
    box!.y + (slot.centerY / layout.canvasHeight) * box!.height,
  );
  for (const nextSlot of layout.queueSlots.slice(1, 3)) {
    await page.touchscreen.tap(
      box!.x + (nextSlot.centerX / layout.canvasWidth) * box!.width,
      box!.y + (nextSlot.centerY / layout.canvasHeight) * box!.height,
    );
  }
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('#hud-pixels')).toHaveText('0');
});
