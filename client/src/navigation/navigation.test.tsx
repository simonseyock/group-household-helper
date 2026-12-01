import path from 'node:path';
import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

// The app's real routes and root layout.
const appDir = path.resolve(__dirname, '../../app');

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

// The icon font does not load in Jest, and Paper warns about every icon. Icons are not under test.
const warn = console.warn;
beforeAll(() => {
  jest.spyOn(console, 'warn').mockImplementation((message, ...rest) => {
    if (typeof message === 'string' && message.includes('icon libraries')) return;
    warn(message, ...rest);
  });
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
