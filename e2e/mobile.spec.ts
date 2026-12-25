import { expect, tapQueue, test, upload } from './helpers';

for (const viewport of [
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 412, height: 915 },
  { width: 915, height: 412 },
]) {
  test(`touch gameplay and dialogs at ${viewport.width}x${viewport.height}`, async ({ healthyPage: page }) => {
    await page.setViewportSize(viewport);
    await upload(page);
    const canvas = page.locator('#game-canvas');
    await expect.poll(async () => (await canvas.boundingBox())?.width).toBeGreaterThan(0);
    const geometry = await page.evaluate(() => {
      const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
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
    expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.viewportWidth + 1);
    expect(geometry.scrollHeight).toBeLessThanOrEqual(geometry.viewportHeight + 1);
    await tapQueue(page, 0);
    await expect(page.locator('#win-dialog')).toBeVisible();
    await expect(page.locator('#hud-pixels')).toHaveText('0');
    await page.locator('#btn-win-replay').tap();
    await expect(page.locator('#hud-pixels')).toHaveText('16');
    await page.getByRole('button', { name: 'Open menu', exact: true }).tap();
    await expect(page.locator('#menu-dialog')).toBeVisible();
    await page.locator('#btn-resume-menu').tap();
    await expect(page.locator('#menu-dialog')).not.toBeVisible();
  });
}
