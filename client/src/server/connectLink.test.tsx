import path from 'node:path';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, userEvent } from '@testing-library/react-native';
import { router as appRouter } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';

import { client } from '../api/client';

// The app's real routes and root layout, as on Android (Jest renders the native platform).
const appDir = path.resolve(__dirname, '../app');

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

/** Lets the health check at `serverAddress` answer like a household server, and nothing else. */
function householdServerAt(serverAddress: string) {
  fetchMock.mockImplementation(async (url: string) => {
    if (url === `${serverAddress}/api/actuator/health`) {
      return { ok: true, status: 200, json: async () => ({ status: 'UP' }) };
    }
    throw new TypeError('Network request failed');
  });
}

/** The path `grouphouseholdhelper://connect?server=…` opens. */
const connectLink = (server: string) => `/connect?server=${encodeURIComponent(server)}`;

test('a connect link sets up a fresh app without typing', async () => {
  householdServerAt('http://10.0.2.2:18080');
  const router = await renderRouter(appDir, { initialUrl: connectLink('http://10.0.2.2:18080/') });

  expect(await screen.findByRole('link', { name: 'Buy' })).toBeOnTheScreen();
  expect(router.getPathname()).toBe('/');
  expect(screen.queryByLabelText('Back')).not.toBeOnTheScreen();
  expect(await AsyncStorage.getItem('serverAddress')).toBe('http://10.0.2.2:18080');
  expect(client.getConfig().baseUrl).toBe('http://10.0.2.2:18080/api');
});

test('a link to the server the app already uses just opens the start screen', async () => {
  await AsyncStorage.setItem('serverAddress', 'http://10.0.2.2:18080');
  const router = await renderRouter(appDir, { initialUrl: connectLink('10.0.2.2:18080') });

  expect(await screen.findByRole('link', { name: 'Buy' })).toBeOnTheScreen();
  expect(router.getPathname()).toBe('/');
  expect(fetchMock).not.toHaveBeenCalled();
});

test('a link to another server asks before replacing the address', async () => {
  await AsyncStorage.setItem('serverAddress', 'http://10.0.2.2:8080');
  householdServerAt('http://192.168.1.20:8080');
  const user = userEvent.setup();
  const router = await renderRouter(appDir, { initialUrl: connectLink('http://192.168.1.20:8080') });

  expect(
    await screen.findByText(
      'This link connects the app to http://192.168.1.20:8080. It is connected to http://10.0.2.2:8080 now. Switch to the new server?',
    ),
  ).toBeOnTheScreen();
  expect(fetchMock).not.toHaveBeenCalled();

  await user.press(screen.getByRole('button', { name: 'Switch server' }));

  expect(await screen.findByRole('link', { name: 'Buy' })).toBeOnTheScreen();
  expect(router.getPathname()).toBe('/');
  expect(await AsyncStorage.getItem('serverAddress')).toBe('http://192.168.1.20:8080');
  expect(client.getConfig().baseUrl).toBe('http://192.168.1.20:8080/api');
});

test('keeping the current server leaves the address alone', async () => {
  await AsyncStorage.setItem('serverAddress', 'http://10.0.2.2:8080');
  const user = userEvent.setup();
  const router = await renderRouter(appDir, { initialUrl: connectLink('http://192.168.1.20:8080') });

  await user.press(await screen.findByRole('button', { name: 'Keep current server' }));

  expect(await screen.findByRole('link', { name: 'Buy' })).toBeOnTheScreen();
  expect(router.getPathname()).toBe('/');
  expect(await AsyncStorage.getItem('serverAddress')).toBe('http://10.0.2.2:8080');
  expect(fetchMock).not.toHaveBeenCalled();
});

test('if no household server answers, the link offers to try again or save anyway', async () => {
  householdServerAt('http://somewhere-else:8080');
  const user = userEvent.setup();
  const router = await renderRouter(appDir, { initialUrl: connectLink('http://192.168.1.20:8080') });

  expect(await screen.findByText('No household server answers at http://192.168.1.20:8080.')).toBeOnTheScreen();
  // The check is over, so the screen no longer says it is connecting.
  expect(screen.queryByText('Connecting to http://192.168.1.20:8080 …')).not.toBeOnTheScreen();
  expect(await AsyncStorage.getItem('serverAddress')).toBeNull();

  householdServerAt('http://192.168.1.20:8080');
  await user.press(screen.getByRole('button', { name: 'Try again' }));

  expect(await screen.findByRole('link', { name: 'Buy' })).toBeOnTheScreen();
  expect(router.getPathname()).toBe('/');
  expect(await AsyncStorage.getItem('serverAddress')).toBe('http://192.168.1.20:8080');
});

test('a link without a valid address leads to entering it by hand', async () => {
  const user = userEvent.setup();
  const router = await renderRouter(appDir, { initialUrl: '/connect?server=not%20an%20address' });

  expect(await screen.findByText('This link does not contain a valid server address.')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Enter the address by hand' }));

  expect(router.getPathname()).toBe('/server');
  expect(fetchMock).not.toHaveBeenCalled();
});

test('a link arriving while the app is open returns to the start screen it came from', async () => {
  await AsyncStorage.setItem('serverAddress', 'http://10.0.2.2:8080');
  householdServerAt('http://192.168.1.20:8080');
  const user = userEvent.setup();
  const router = await renderRouter(appDir);
  expect(await screen.findByRole('link', { name: 'Buy' })).toBeOnTheScreen();

  await act(async () => appRouter.push(connectLink('http://192.168.1.20:8080')));
  await user.press(await screen.findByRole('button', { name: 'Switch server' }));

  expect(await screen.findByRole('link', { name: 'Buy' })).toBeOnTheScreen();
  expect(router.getPathname()).toBe('/');
  // Back to the start screen that was open, not a second one on top of it.
  expect(screen.queryByLabelText('Back')).not.toBeOnTheScreen();
  expect(await AsyncStorage.getItem('serverAddress')).toBe('http://192.168.1.20:8080');
});
