// Stats is a page under Boards (the layout spec, November 2026), not a panel
// over the game: its own address, its tabs links, and Back leaves it.
import { expect, test } from './fixtures';

test('the Boards link opens a page, not a dialog', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Site' }).getByRole('link', { name: 'Boards' }).click();
  await expect(page).toHaveURL(/\/stats\/boards$/);
  await expect(page.getByRole('heading', { level: 1, name: 'The boards' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('each tab is a link to its own address, the open one marked', async ({ page }) => {
  await page.goto('/stats/overall');
  const tabs = page.getByRole('navigation', { name: 'Stats' });
  await expect(tabs.getByRole('link', { name: 'Overall' })).toHaveAttribute('aria-current', 'page');
  await tabs.getByRole('link', { name: 'History' }).click();
  await expect(page).toHaveURL(/\/stats\/history$/);
  await expect(tabs.getByRole('link', { name: 'History' })).toHaveAttribute('aria-current', 'page');
  await page.goBack();
  await expect(page).toHaveURL(/\/stats\/overall$/);
});

test('the tabs fit a small phone on one line', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/stats/boards');
  const tabs = page.getByRole('navigation', { name: 'Stats' });
  await expect(tabs).toBeVisible();
  expect(await tabs.evaluate((el) => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().height < 60)).toBe(true);
});

test('Word Ladder and Bridge have their numbers, even when they are all you have played', async ({ page }) => {
  // Both were recorded (stats.ts) and never shown, and the page counted only
  // the other eight when deciding whether anything had been played -- so
  // playing only these two got "Nothing recorded yet".
  await page.addInitScript(() => {
    localStorage.setItem('anagrimoire:stats:v1', JSON.stringify({
      daily: {
        ladder: { solved: 3, inPar: 2, revealed: 1, bestTimeMs: 42_000, totalTimeMs: 150_000 },
        bridge: { boards: 2, found: 13, hints: 4, revealed: 1, bestTimeMs: 95_000, totalTimeMs: 200_000 },
      },
      practice: {},
    }));
  });
  await page.goto('/stats/overall');
  await expect(page.getByText(/Nothing recorded yet/)).toHaveCount(0);

  const ladder = page.getByRole('region', { name: 'Word ladder' });
  await expect(ladder).toContainText('3Solved');
  await expect(ladder).toContainText('2In par');
  await expect(ladder).toContainText('1Revealed');
  await expect(ladder).toContainText('0:42Best time');

  const bridge = page.getByRole('region', { name: 'Bridge' });
  await expect(bridge).toContainText('2Full boards');
  await expect(bridge).toContainText('13Bridges found');
  await expect(bridge).toContainText('4Hints used');
  await expect(bridge).toContainText('1:35Best full board');
});
