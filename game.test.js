const { test, expect } = require('@playwright/test');

test('game interaction', async ({ page }) => {
  await page.goto('file:///home/muon/Github/zombie-game/index.html');
  const canvas = await page.$('#gameCanvas');
  // focus canvas for keyboard events
  await page.evaluate(() => document.getElementById('gameCanvas').focus());

  // Verify help overlay toggles with H key
  const help = await page.$('#helpOverlay');
  // Initially hidden
  expect(await help.evaluate(e => e.style.display)).toBe('none');
  await page.keyboard.press('h');
  expect(await help.evaluate(e => e.style.display)).toBe('flex');
  await page.keyboard.press('h');
  expect(await help.evaluate(e => e.style.display)).toBe('none');

  // Try to increase score by shooting repeatedly for a few seconds
  const scoreDiv = await page.$('#score');
  const getScore = async () => parseInt((await scoreDiv.textContent()).replace('Score: ', ''), 10);
  const startScore = await getScore();
  // fire projectiles every 300ms for 4 seconds
  const endTime = Date.now() + 6000;
  while (Date.now() < endTime) {
    await page.keyboard.press('Space');
    await new Promise(r => setTimeout(r, 200));
  }
  // wait for any collisions to resolve
  await new Promise(r => setTimeout(r, 2000));
  const finalScore = await getScore();
  expect(finalScore).toBeGreaterThan(startScore);
});
