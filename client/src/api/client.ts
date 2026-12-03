import { client } from './generated/client.gen';
import { apiBaseUrlFor } from '../server/serverAddress';

/**
 * Base URL of the server API. On the web the app is served by the `web` container, which forwards
 * `/api` to the server, so a relative URL works. Override with EXPO_PUBLIC_API_BASE_URL, e.g. when
 * running the Expo dev server against a stack elsewhere. The Android app replaces it at runtime
 * with the server address set in the app (see useApiServerAddress).
 */
client.setConfig({ baseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? '/api' });

/** Sends all further API requests to the server at `serverAddress` (a web address, see serverAddress.ts). */
export function setApiServerAddress(serverAddress: string) {
  client.setConfig({ baseUrl: apiBaseUrlFor(serverAddress) });
}

export { client };
