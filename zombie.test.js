const { test, expect } = require('@playwright/test');

test('load game page', async ({ page }) => {
  await page.goto('file:///home/muon/Github/zombie-game/index.html');
  const title = await page.title();
  console.log('Page title:', title);
  expect(title).toBeTruthy();
});
