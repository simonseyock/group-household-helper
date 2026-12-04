import path from 'node:path';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

// The app's real routes and root layout.
const appDir = path.resolve(__dirname, '../app');

beforeEach(async () => {
  // The Android app only shows the sub-apps once its server address is set (#88).
  await AsyncStorage.setItem('serverAddress', 'http://10.0.2.2:8080');
});

test('the app opens on the start screen with a button for each sub-app', async () => {
  const router = await renderRouter(appDir);

  expect(await screen.findByRole('link', { name: 'Buy' })).toBeOnTheScreen();
  expect(router.getPathname()).toBe('/');
  for (const name of ['Buy', 'Order', 'Storage']) {
    expect(screen.getByRole('link', { name })).toBeOnTheScreen();
  }
});

test('a button opens its sub-app, and back leads to the start screen', async () => {
  const user = userEvent.setup();
  const router = await renderRouter(appDir);

  await user.press(await screen.findByRole('link', { name: 'Storage' }));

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
