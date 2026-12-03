import path from 'node:path';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { client } from '../api/client';

// The app's real routes and root layout, as on Android (Jest renders the native platform).
const appDir = path.resolve(__dirname, '../app');

const fetchMock = jest.fn();

beforeEach(async () => {
  await AsyncStorage.clear();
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

test('on first launch the app asks for the server address, checks it and remembers it', async () => {
  householdServerAt('http://10.0.2.2:18080');
  const user = userEvent.setup();
  const router = await renderRouter(appDir);

  expect(await screen.findByRole('header', { name: 'Server address' })).toBeOnTheScreen();
  expect(router.getPathname()).toBe('/server');

  await user.type(screen.getByLabelText('Server address'), '10.0.2.2:18080');
  await user.press(screen.getByRole('button', { name: 'Connect' }));

  expect(await screen.findByRole('link', { name: 'Buy' })).toBeOnTheScreen();
  expect(router.getPathname()).toBe('/');
  // The start screen replaced the setup, so there's nothing to go back to.
  expect(screen.queryByLabelText('Back')).not.toBeOnTheScreen();
  expect(await AsyncStorage.getItem('serverAddress')).toBe('http://10.0.2.2:18080');
  expect(client.getConfig().baseUrl).toBe('http://10.0.2.2:18080/api');
});

test('an address where no household server answers is not saved, unless the user saves it anyway', async () => {
  householdServerAt('http://somewhere-else:8080');
  const user = userEvent.setup();
  const router = await renderRouter(appDir);

  await user.type(await screen.findByLabelText('Server address'), '192.168.1.10:8080');
  await user.press(screen.getByRole('button', { name: 'Connect' }));

  expect(await screen.findByText('No household server answers at http://192.168.1.10:8080.')).toBeOnTheScreen();
  expect(await AsyncStorage.getItem('serverAddress')).toBeNull();

  await user.press(screen.getByRole('button', { name: 'Save anyway' }));

  expect(await screen.findByRole('link', { name: 'Buy' })).toBeOnTheScreen();
  expect(router.getPathname()).toBe('/');
  expect(await AsyncStorage.getItem('serverAddress')).toBe('http://192.168.1.10:8080');
});

test('an invalid address is pointed out without calling anything', async () => {
  const user = userEvent.setup();
  await renderRouter(appDir);

  await user.type(await screen.findByLabelText('Server address'), 'not an address');
  await user.press(screen.getByRole('button', { name: 'Connect' }));

  expect(await screen.findByText(/not a valid address/)).toBeOnTheScreen();
  expect(fetchMock).not.toHaveBeenCalled();
});

test('a remembered address opens the start screen, and it can be changed from there', async () => {
  await AsyncStorage.setItem('serverAddress', 'http://10.0.2.2:8080');
  householdServerAt('http://192.168.1.20:8080');
  const user = userEvent.setup();
  const router = await renderRouter(appDir);

  expect(await screen.findByRole('link', { name: 'Buy' })).toBeOnTheScreen();
  expect(client.getConfig().baseUrl).toBe('http://10.0.2.2:8080/api');

  await user.press(screen.getByRole('button', { name: 'Change server address' }));

  expect(router.getPathname()).toBe('/server');
  expect(screen.getByLabelText('Server address')).toHaveDisplayValue('http://10.0.2.2:8080');

  await user.clear(screen.getByLabelText('Server address'));
  await user.type(screen.getByLabelText('Server address'), '192.168.1.20:8080');
  await user.press(screen.getByRole('button', { name: 'Connect' }));

  expect(await screen.findByRole('link', { name: 'Buy' })).toBeOnTheScreen();
  expect(router.getPathname()).toBe('/');
  expect(await AsyncStorage.getItem('serverAddress')).toBe('http://192.168.1.20:8080');
  expect(client.getConfig().baseUrl).toBe('http://192.168.1.20:8080/api');

  // The setting was opened on top of the start screen, so saving went back instead of stacking it again.
  expect(screen.queryByLabelText('Back')).not.toBeOnTheScreen();
});
