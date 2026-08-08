const { test, expect } = require('@playwright/test');

test('player moves with arrow keys', async ({ page }) => {
  await page.goto('file:///home/muon/Github/zombie-game/index.html');
  // focus canvas
  await page.evaluate(() => document.getElementById('gameCanvas').focus());
  const initial = await page.evaluate(() => player.x);
  // press ArrowRight several times
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('ArrowRight');
    await new Promise(r => setTimeout(r, 100));
  }
  const after = await page.evaluate(() => player.x);
  // wait for movement frames
  await new Promise(r => setTimeout(r, 500));
  const finalPos = await page.evaluate(() => player.x);
  expect(finalPos).toBeGreaterThan(initial);
});
