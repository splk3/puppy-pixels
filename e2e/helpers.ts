import { test as base, expect, type Page } from '@playwright/test';
import { generateBalancedDeck } from '../src/pipeline/deckGenerator';
import { computePlayfieldLayout } from '../src/renderer/layout';

export const test = base.extend<{ healthyPage: Page }>({
  healthyPage: async ({ page }, use) => {
    const failures: string[] = [];
    page.on('pageerror', (error) => failures.push(error.message));
    page.on('requestfailed', (request) => {
      if (request.url().startsWith('http://127.0.0.1:4173/')) {
        failures.push(`${request.url()}: ${request.failure()?.errorText}`);
      }
    });
    page.on('response', (response) => {
      if (response.status() >= 400) {
        failures.push(`${response.status()} ${response.url()}`);
      }
    });
    await page.addInitScript(() => {
      let seed = 123;
      Math.random = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
    });
    await page.goto('./');
    await expect(page.locator('#menu-dialog')).toBeVisible();
    await use(page);
    expect(failures).toEqual([]);
  },
});

export { expect };

export function seededRng(seed: number): () => number {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export async function imageFile(
  page: Page,
  mimeType = 'image/png',
  layered = false,
) {
  const data = await page.evaluate(
    ({ mimeType, layered }) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 48;
      const context = canvas.getContext('2d')!;
      context.fillStyle = '#2080e0';
      if (layered || mimeType === 'image/jpeg') {
        context.fillRect(0, 0, 48, 48);
      } else {
        context.fillRect(22, 22, 4, 4);
      }
      if (layered) {
        context.fillStyle = '#e08020';
        context.fillRect(1, 1, 46, 46);
      }
      return canvas.toDataURL(mimeType);
    },
    { mimeType, layered },
  );
  expect(data).toMatch(new RegExp(`^data:${mimeType};base64,`));
  return {
    name: `fixture.${mimeType === 'image/jpeg' ? 'jpg' : mimeType.split('/')[1]}`,
    mimeType,
    buffer: Buffer.from(data.split(',')[1], 'base64'),
  };
}

export async function resetRandom(page: Page) {
  await page.evaluate(() => {
    let seed = 123;
    Math.random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  });
}

export async function upload(
  page: Page,
  mimeType = 'image/png',
  layered = false,
) {
  const file = await imageFile(page, mimeType, layered);
  await resetRandom(page);
  await page.locator('#file-input').setInputFiles(file);
  await expect(page.locator('#menu-dialog')).not.toBeVisible();
  await expect(page.locator('#hud-pixels')).toHaveText('2304');
}

export async function uploadShortPuzzle(page: Page) {
  // An opaque, narrow image retains transparent letterboxing after contain-fit.
  const data = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 48;
    canvas.height = 1;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#2080e0';
    context.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  });
  await resetRandom(page);
  await page.locator('#file-input').setInputFiles({
    name: 'short.png',
    mimeType: 'image/png',
    buffer: Buffer.from(data.split(',')[1], 'base64'),
  });
  await expect(page.locator('#menu-dialog')).not.toBeVisible();
  await expect(page.locator('#hud-pixels')).toHaveText('48');
  await expect(page.locator('#hud-deck')).toHaveText('3');
}

export async function tapQueue(page: Page, index: number) {
  const box = await page.locator('#game-canvas').boundingBox();
  expect(box).not.toBeNull();
  const slot = computePlayfieldLayout(
    Math.round(box!.width),
    Math.round(box!.height),
  ).queueSlots[index];
  await page.touchscreen.tap(box!.x + slot.centerX, box!.y + slot.centerY);
}

export function blockedQueueKeys(): string[] {
  const deck = generateBalancedDeck(
    [
      { colorId: 0, count: 2116 },
      { colorId: 1, count: 188 },
    ],
    new Set([1]),
    seededRng(123),
  );
  const queue = deck.splice(0, 6);
  const keys: string[] = [];
  for (let i = 0; i < 6; i++) {
    const index = queue.findIndex((puppy) => puppy.colorId === 0);
    expect(index).toBeGreaterThanOrEqual(0);
    keys.push(String(index + 1));
    // Exposed border puppies remain queued, so the engine draws from the deck head.
    queue[index] = deck.shift()!;
  }
  return keys;
}
