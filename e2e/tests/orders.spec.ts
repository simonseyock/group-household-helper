import { expect, test } from '@playwright/test';

test('an order created in the web UI is stored and listed', async ({ page, request }) => {
  // Unique per run, in case the test runs against an existing stack (E2E_BASE_URL).
  const item = `Penne ${Date.now()}`;

  // 1. Open the web UI through the web container (nginx), and the Order sub-app from the start
  //    screen.
  await page.goto('/');
  await page.getByRole('link', { name: 'Order' }).click();
  await expect(page.getByRole('heading', { name: 'Open orders' })).toBeVisible();

  // 2. Create the order "Penne × 2".
  await page.getByRole('textbox', { name: 'Item' }).fill(item);
  await page.getByRole('textbox', { name: 'Amount' }).fill('2');
  await page.getByRole('button', { name: 'Add order' }).click();

  // 3. It appears in the list, and is still there after a reload.
  const listed = page.getByLabel(`${item}, 2`);
  await expect(listed).toBeVisible();
  await page.reload();
  await expect(listed).toBeVisible();

  // 4. The API (nginx → Spring Boot → PostgreSQL) returns it as open.
  const response = await request.get('/api/orders?status=open');
  expect(response.ok()).toBe(true);
  expect(await response.json()).toContainEqual(
    expect.objectContaining({ item, amount: 2, status: 'open' }),
  );
});
