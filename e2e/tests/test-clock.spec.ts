import { expect, test } from '@playwright/test';

// The e2e stack runs with the test clock enabled (stack.ts), so tests can move the server's time
// forward instead of waiting, for example past the automatic finish of a shopping trip (#76).
test('the test clock moves the server time forward', async ({ request }) => {
  const first = await request.post('/api/test/clock/advance', { data: { minutes: 0 } });
  expect(first.ok()).toBe(true);
  const before = Date.parse((await first.json()).now);

  const second = await request.post('/api/test/clock/advance', { data: { minutes: 30 } });
  expect(second.ok()).toBe(true);
  const after = Date.parse((await second.json()).now);

  const minutes = (after - before) / 60_000;
  expect(minutes).toBeGreaterThanOrEqual(30);
  expect(minutes).toBeLessThan(31);
});
