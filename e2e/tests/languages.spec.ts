// The app follows the browser language and can be switched by hand (ADR 0013, #85).
import { type Browser, expect, test } from '@playwright/test';

/** A fresh browser session whose preferred languages are `languages`, most preferred first. */
async function pageWithLanguages(browser: Browser, languages: string[]) {
  const context = await browser.newContext({ locale: languages[0] });
  await context.addInitScript((preferred) => {
    Object.defineProperty(navigator, 'languages', { get: () => preferred });
  }, languages);
  return context.newPage();
}

for (const { languages, lang, buy } of [
  { languages: ['de-DE'], lang: 'de', buy: 'Einkaufen' },
  { languages: ['es-ES'], lang: 'es', buy: 'Comprar' },
  { languages: ['en-GB'], lang: 'en', buy: 'Buy' },
  // The first supported language wins.
  { languages: ['fr-FR', 'es-MX', 'de-DE'], lang: 'es', buy: 'Comprar' },
  // None supported: English.
  { languages: ['fr-FR', 'it-IT'], lang: 'en', buy: 'Buy' },
]) {
  test(`browser languages ${languages.join(', ')} show the app in "${lang}"`, async ({ browser }) => {
    const page = await pageWithLanguages(browser, languages);
    await page.goto('/');

    await expect(page.getByRole('link', { name: buy })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await page.context().close();
  });
}

test('a language chosen by hand overrides the browser language and survives a reload', async ({ browser }) => {
  const page = await pageWithLanguages(browser, ['de-DE']);
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Einkaufen' })).toBeVisible();

  await page.getByRole('button', { name: 'Sprache: Deutsch' }).click();
  await page.getByRole('menuitem', { name: 'Español' }).click();
  await expect(page.getByRole('link', { name: 'Comprar' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');

  // Sub-apps and the app bar switch too, and the choice is remembered on this device.
  await page.getByRole('link', { name: 'Despensa' }).click();
  await expect(page.getByRole('heading', { name: 'Despensa' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Despensa' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Añadir lugar' })).toBeVisible();

  await page.getByRole('button', { name: 'Idioma: Español' }).click();
  await page.getByRole('menuitem', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: 'Storage' })).toBeVisible();
  await page.context().close();
});

test('on a wide screen the languages open as a dropdown, on a phone as a dialog', async ({ browser }) => {
  for (const { width, dialog } of [
    { width: 1280, dialog: false },
    { width: 390, dialog: true },
  ]) {
    const context = await browser.newContext({ locale: 'en-US', viewport: { width, height: 800 } });
    const page = await context.newPage();
    await page.goto('/');
    // Tapped straight after loading, which once left Paper's dropdown closed.
    await page.getByRole('button', { name: 'Language: English' }).click();

    await expect(page.getByRole('menuitem', { name: 'Deutsch' })).toBeVisible();
    await expect(page.getByText('Language', { exact: true })).toHaveCount(dialog ? 1 : 0);
    await page.getByRole('menuitem', { name: 'Deutsch' }).click();
    await expect(page.getByRole('link', { name: 'Einkaufen' })).toBeVisible();
    await context.close();
  }
});
