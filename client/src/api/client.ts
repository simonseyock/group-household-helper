import { client } from './generated/client.gen';

/**
 * Base URL of the server API. On the web the app is served by the `web` container, which forwards
 * `/api` to the server, so a relative URL works. Override with EXPO_PUBLIC_API_BASE_URL, e.g. when
 * running the Expo dev server against a stack elsewhere.
 */
export const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? '/api';

client.setConfig({ baseUrl: apiBaseUrl });

export { client };
