import path from 'node:path';
import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

// The app's real routes and root layout.
const appDir = path.resolve(__dirname, '../app');

const safeAreaMetrics = {
  frame: { x: 0, y: 0, width: 400, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const { createElement } = jest.requireActual('react');
  return {
    ...actual,
    SafeAreaProvider: (props: object) =>
      createElement(actual.SafeAreaProvider, { initialMetrics: safeAreaMetrics, ...props }),
  };
});

test('the app opens on the start screen with a button for each sub-app', async () => {
  const router = await renderRouter(appDir);

  expect(router.getPathname()).toBe('/');
  for (const name of ['Buy', 'Order', 'Storage']) {
    expect(screen.getByRole('link', { name })).toBeOnTheScreen();
  }
});

test('a button opens its sub-app, and back leads to the start screen', async () => {
  const user = userEvent.setup();
  const router = await renderRouter(appDir);

  await user.press(screen.getByRole('link', { name: 'Storage' }));

  expect(router.getPathname()).toBe('/storage');
  expect(await screen.findByRole('header', { name: 'Storage' })).toBeOnTheScreen();

  await user.press(screen.getByLabelText('Back'));

  expect(router.getPathname()).toBe('/');
  expect(screen.getByRole('link', { name: 'Buy' })).toBeOnTheScreen();
});

test('a sub-app opened by its URL has the start screen to go back to', async () => {
  const user = userEvent.setup();
  const router = await renderRouter(appDir, { initialUrl: '/buy' });

  expect(await screen.findByRole('header', { name: 'Buy' })).toBeOnTheScreen();

  await user.press(screen.getByLabelText('Back'));

  expect(router.getPathname()).toBe('/');
});

test('the language button switches every text, including the app bar', async () => {
  const user = userEvent.setup();
  await renderRouter(appDir);

  await user.press(screen.getByLabelText('Language: English'));
  await user.press(await screen.findByText('Deutsch'));

  for (const name of ['Einkaufen', 'Bestellen', 'Vorrat']) {
    expect(await screen.findByRole('link', { name })).toBeOnTheScreen();
  }
  await user.press(screen.getByRole('link', { name: 'Vorrat' }));
  expect(await screen.findByRole('header', { name: 'Vorrat' })).toBeOnTheScreen();
  expect(screen.getByLabelText('Zurück')).toBeOnTheScreen();
  expect(screen.getByLabelText('Sprache: Deutsch')).toBeOnTheScreen();
});
