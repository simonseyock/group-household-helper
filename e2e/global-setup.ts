import { startStack } from './stack.ts';

/** Starts the stack once for all tests. The returned function is Playwright's global teardown. */
export default async function globalSetup() {
  if (process.env.E2E_BASE_URL) {
    // Testing against a stack that is already running; leave it alone.
    return;
  }
  const { baseURL, stop } = await startStack();
  // Workers start after global setup and inherit this, so the config's baseURL picks it up.
  process.env.E2E_BASE_URL = baseURL;
  return stop;
}
