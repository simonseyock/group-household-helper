// Acceptance test for milestone 1, "Storage and shopping" (#43).
//
// It walks through the milestone's goals with two members in two browser sessions, following the
// user stories in docs/requirements/ (STO-*, ORD-*, SHO-*). It is marked test.fail() until the milestone
// is reached: CI stays green while it fails, and flags the moment it starts passing. Then remove
// test.fail().
//
// The screens don't exist yet, so the helpers below describe them by accessible roles and names.
// When the features are built, adapt the helpers rather than the steps, so the steps keep reading
// like the user stories.
import { type APIRequestContext, type Page, expect, test } from '@playwright/test';

// --- Start screen -------------------------------------------------------------------------------

/** The app opens on the start screen, which has a big button for each sub-app (#25). */
async function openSubApp(page: Page, name: 'Buy' | 'Order' | 'Storage') {
  await page.goto('/');
  await page.getByRole('link', { name }).click();
  await expect(page.getByRole('heading', { name })).toBeVisible();
}

// --- Storage ------------------------------------------------------------------------------------

async function openStorage(page: Page) {
  await openSubApp(page, 'Storage');
}

/** STO-1: anyone can set up a storage place. */
async function addPlace(page: Page, place: string) {
  await page.getByRole('button', { name: 'Add place' }).click();
  await page.getByRole('textbox', { name: 'Place' }).fill(place);
  await page.getByRole('button', { name: 'Save place' }).click();
  await expect(page.getByRole('button', { name: place })).toBeVisible();
}

/** STO-1, STO-2: an item lives in exactly one place and has a target amount as a guide. */
async function addItem(page: Page, item: string, place: string, target: number) {
  await page.getByRole('button', { name: 'Add item' }).click();
  await page.getByRole('textbox', { name: 'Item' }).fill(item);
  await page.getByRole('combobox', { name: 'Place' }).click();
  await page.getByRole('option', { name: place }).click();
  await page.getByRole('textbox', { name: 'Target amount' }).fill(String(target));
  await page.getByRole('button', { name: 'Save item' }).click();
}

/**
 * An item in the Order sub-app, the only place that shows *ordered ×n* and *just bought* (ORD-3,
 * ORD-5). Its accessible name starts with the item's name.
 */
function itemEntry(page: Page, item: string) {
  return page.getByRole('listitem').filter({ hasText: item });
}

/** ORD-3: the item shows whether it's ordered, and how many. */
async function expectOrdered(page: Page, item: string, amount: number) {
  await expect(itemEntry(page, item)).toContainText(`ordered ×${amount}`);
}

async function expectNotOrdered(page: Page, item: string) {
  await expect(itemEntry(page, item)).not.toContainText('ordered');
}

/** ORD-5: an item bought today shows as "just bought" until the end of the day. */
async function expectJustBought(page: Page, item: string) {
  await expect(itemEntry(page, item)).toContainText('just bought');
}

async function expectNotJustBought(page: Page, item: string) {
  await expect(itemEntry(page, item)).not.toContainText('just bought');
}

// --- Ordering -----------------------------------------------------------------------------------

async function openOrder(page: Page) {
  await openSubApp(page, 'Order');
}

/** ORD-1: find an item by search. */
async function search(page: Page, query: string) {
  await page.getByRole('searchbox', { name: 'Search items' }).fill(query);
}

/** ORD-2: find an item by choosing its place. */
async function choosePlace(page: Page, place: string) {
  await page.getByRole('searchbox', { name: 'Search items' }).clear();
  await page.getByRole('button', { name: place }).click();
}

/** ORD-1, ORD-4: tapping an item orders it; tapping again raises the amount. */
async function tapToOrder(page: Page, item: string) {
  await itemEntry(page, item).getByRole('button', { name: `Order ${item}` }).click();
}

// --- Shopping -----------------------------------------------------------------------------------

async function openBuy(page: Page) {
  await openSubApp(page, 'Buy');
}

/** SHO-1 */
async function startTrip(page: Page) {
  await page.getByRole('button', { name: 'Start shopping trip' }).click();
  await expect(page.getByRole('heading', { name: 'Shopping trip' })).toBeVisible();
}

/** SHO-2: ticking an item reports it as bought. */
async function tick(page: Page, item: string) {
  await page.getByRole('checkbox', { name: item }).check();
}

/** SHO-5 */
async function confirmWholeList(page: Page) {
  await page.getByRole('button', { name: 'Confirm whole list' }).click();
}

async function expectNoRunningTrip(page: Page) {
  await expect(page.getByRole('button', { name: 'Start shopping trip' })).toBeVisible();
}

// --- Test clock ---------------------------------------------------------------------------------

/**
 * Moves the server's clock forward, so the automatic finish 30 minutes after the last tick (SHO-3)
 * can be tested without waiting. The endpoint exists only when the stack runs with the test clock
 * enabled (#76).
 */
async function advanceClock(request: APIRequestContext, minutes: number) {
  const response = await request.post('/api/test/clock/advance', { data: { minutes } });
  expect(response.ok(), `advancing the test clock returned ${response.status()}`).toBe(true);
}

// --- The test -----------------------------------------------------------------------------------

// Steps fail on their own instead of waiting for the test timeout: a timed-out test doesn't count as
// the expected failure of test.fail(). The whole walkthrough gets more time than the default.
test.use({ actionTimeout: 10_000 });
test.setTimeout(120_000);

test('milestone 1: two members set up storage, order, and shop at the same time', async ({
  browser,
  request,
}) => {
  test.fail(true, 'Milestone 1 is not reached yet (#43). Remove this line once the test passes.');

  // Unique per run, in case the test runs against an existing stack (E2E_BASE_URL).
  const run = Date.now();
  const shelf = `Shelf ${run}`;
  const fridge = `Fridge ${run}`;
  const penne = `Penne ${run}`;
  const soyCream = `Soy cream ${run}`;
  const onions = `Onions ${run}`;
  const mushrooms = `Mushrooms ${run}`;

  // Two members, each in their own browser session.
  const a = await (await browser.newContext()).newPage();
  const b = await (await browser.newContext()).newPage();

  // Goal 1: set up storage places and the items in them, each with a target amount (STO-1, STO-2).
  await openStorage(a);
  await addPlace(a, shelf);
  await addPlace(a, fridge);
  await addItem(a, penne, shelf, 2);
  await addItem(a, onions, shelf, 3);
  await addItem(a, soyCream, fridge, 1);
  await addItem(a, mushrooms, fridge, 1);

  // Goal 2: order by search or by place, see what's ordered, tap again for more.

  // While cooking, member A notices penne, soy cream and onions are running low and searches
  // for them (ORD-1). Tapping penne twice orders two (ORD-4).
  await openOrder(a);
  await search(a, penne);
  await tapToOrder(a, penne);
  await tapToOrder(a, penne);
  await expectOrdered(a, penne, 2);
  await search(a, soyCream);
  await tapToOrder(a, soyCream);
  await search(a, onions);
  await tapToOrder(a, onions);

  // Member B notices penne and mushrooms are running low and orders by place (ORD-2). On the
  // shelf, B sees penne is already ordered ×2 (ORD-3) and leaves it. In the fridge, B orders
  // mushrooms.
  await openOrder(b);
  await choosePlace(b, shelf);
  await expectOrdered(b, penne, 2);
  await choosePlace(b, fridge);
  await expectNotOrdered(b, mushrooms);
  await tapToOrder(b, mushrooms);
  await expectOrdered(b, mushrooms, 1);

  // Goal 3: shopping trips, ticking off, and both ways a trip finishes.

  // Member A starts a trip in front of Aldi (SHO-1) and sees everything that's ordered.
  await openBuy(a);
  await startTrip(a);
  for (const item of [penne, soyCream, onions, mushrooms]) {
    await expect(a.getByRole('checkbox', { name: item })).toBeVisible();
  }

  // A ticks off onions and penne while putting them in the trolley (SHO-2).
  await tick(a, onions);
  await tick(a, penne);

  // At the same time, member B sees in Order that onions and penne are no longer ordered, but
  // just bought (ORD-5), so B doesn't order them again while they're on their way home.
  await openOrder(b);
  await expectNotOrdered(b, onions);
  await expectNotOrdered(b, penne);
  await expectJustBought(b, onions);
  await expectJustBought(b, penne);
  await expectOrdered(b, soyCream, 1);

  // A does nothing else. The trip is still running after 29 minutes, and finishes on its own
  // 30 minutes after the last tick (SHO-3).
  await advanceClock(request, 29);
  await a.reload();
  await expect(a.getByRole('heading', { name: 'Shopping trip' })).toBeVisible();
  await advanceClock(request, 2);
  await expect(async () => {
    await a.reload();
    await expectNoRunningTrip(a);
  }).toPass({ timeout: 15_000 });

  // Member B starts a trip, buys the rest and confirms the whole list at once (SHO-5).
  await openBuy(b);
  await startTrip(b);
  await expect(b.getByRole('checkbox', { name: soyCream })).toBeVisible();
  await expect(b.getByRole('checkbox', { name: mushrooms })).toBeVisible();
  await expect(b.getByRole('checkbox', { name: penne })).toHaveCount(0);
  await confirmWholeList(b);
  await expectNoRunningTrip(b);

  // Nothing is ordered any more, for either member, and everything shows as just bought.
  for (const page of [a, b]) {
    await openOrder(page);
    for (const item of [penne, soyCream, onions, mushrooms]) {
      await expectNotOrdered(page, item);
      await expectJustBought(page, item);
    }
  }

  // A day later, "just bought" is gone (ORD-5).
  await advanceClock(request, 24 * 60);
  await a.reload();
  for (const item of [penne, soyCream, onions, mushrooms]) {
    await expectNotJustBought(a, item);
    await expectNotOrdered(a, item);
  }
});
