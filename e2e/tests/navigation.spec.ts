import { expect, test } from '@playwright/test';

test('each sub-app has its own URL that survives a reload, with the start screen behind it', async ({
  page,
}) => {
  for (const name of ['Buy', 'Order', 'Storage']) {
    await page.goto('/');
    await page.getByRole('link', { name }).click();
    await expect(page.getByRole('heading', { name })).toBeVisible();
    await expect(page).toHaveURL(`/${name.toLowerCase()}`);
  }

  // Opening a sub-app's URL directly (a bookmark, a reload) shows that sub-app.
  await page.goto('/storage');
  await expect(page.getByRole('heading', { name: 'Storage' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Storage' })).toBeVisible();

  // Back leads to the start screen.
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('link', { name: 'Buy' })).toBeVisible();
});
