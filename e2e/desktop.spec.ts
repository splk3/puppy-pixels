import { blockedQueueKeys, expect, test, upload, imageFile, resetRandom } from './helpers';

test('loads built assets at the Pages subpath and plays a starter', async ({ healthyPage: page }) => {
  await expect(page.locator('#starter-grid button')).toHaveCount(6);
  const assets = await page.locator('script[src], link[rel="stylesheet"]').evaluateAll(
    (elements) => elements.map((element) =>
      element instanceof HTMLScriptElement ? element.src : (element as HTMLLinkElement).href),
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
  await expect.poll(async () => Number(await page.locator('#hud-pixels').textContent()))
    .toBeLessThan(2304);
  await page.getByRole('button', { name: 'Open menu', exact: true }).click();
  await expect(page.locator('#menu-dialog')).toBeVisible();
  await page.locator('#btn-resume-menu').click();
  await expect(page.locator('#menu-dialog')).not.toBeVisible();
});

for (const mime of ['image/png', 'image/jpeg', 'image/webp']) {
  test(`uploads and plays ${mime}`, async ({ healthyPage: page }) => {
    await upload(page, mime);
    const before = Number(await page.locator('#hud-pixels').textContent());
    await page.keyboard.press('1');
    await expect.poll(async () => Number(await page.locator('#hud-pixels').textContent()))
      .toBeLessThan(before);
  });
}

test('rejects invalid files and recovers with a valid upload', async ({ healthyPage: page }) => {
  await page.locator('#file-input').setInputFiles({
    name: 'bad.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image'),
  });
  await expect(page.locator('#toast')).toHaveText('Please upload a PNG, JPG, or WebP image.');
  await page.locator('#file-input').setInputFiles({
    name: 'corrupt.png', mimeType: 'image/png', buffer: Buffer.from('not an image'),
  });
  await expect(page.locator('#toast')).toContainText('Could not decode this image file.');
  await expect(page.locator('#menu-dialog')).toBeVisible();
  await upload(page);
});

test('drops an image and clears the drop overlay', async ({ healthyPage: page }) => {
  const file = await imageFile(page);
  const transfer = await page.evaluateHandle(({ bytes, mimeType, name }) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([new Uint8Array(bytes)], name, { type: mimeType }));
    return transfer;
  }, { bytes: [...file.buffer], mimeType: file.mimeType, name: file.name });
  await page.locator('body').dispatchEvent('dragenter', { dataTransfer: transfer });
  await expect(page.locator('#drop-overlay')).toBeVisible();
  await page.locator('body').dispatchEvent('dragover', { dataTransfer: transfer });
  await page.locator('body').dispatchEvent('drop', { dataTransfer: transfer });
  await expect(page.locator('#drop-overlay')).not.toBeVisible();
  await expect(page.locator('#menu-dialog')).not.toBeVisible();
  await expect(page.locator('#hud-pixels')).toHaveText('16');
  await transfer.dispose();
});

test('wins through gameplay, replays the same puzzle, and returns to menu', async ({ healthyPage: page }) => {
  await upload(page);
  await page.keyboard.press('1');
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('#hud-pixels')).toHaveText('0');
  await expect(page.locator('#win-pixels')).toHaveText('16');
  await expect(page.locator('#win-puppies')).toHaveText('1');
  await page.locator('#btn-win-replay').click();
  await expect(page.locator('#win-dialog')).not.toBeVisible();
  await expect(page.locator('#hud-pixels')).toHaveText('16');
  await page.keyboard.press('1');
  await expect(page.locator('#win-dialog')).toBeVisible();
  await page.locator('#btn-win-menu').click();
  await expect(page.locator('#menu-dialog')).toBeVisible();
});

test('reaches a real stalemate and retries the same layered puzzle', async ({ healthyPage: page }) => {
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
  await expect(page.locator('#gameover-dialog')).not.toBeVisible();
});
