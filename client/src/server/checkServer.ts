import { apiBaseUrlFor } from './serverAddress';

const DEFAULT_TIMEOUT_MILLISECONDS = 5000;

/**
 * Whether a household server answers at `serverAddress`: its health endpoint (Spring Boot
 * Actuator, below `/api`) reports `UP`. Anything else (no answer within the timeout, another web
 * server, an unhealthy server) counts as no.
 */
export async function checkServer(
  serverAddress: string,
  { timeoutMilliseconds = DEFAULT_TIMEOUT_MILLISECONDS } = {},
): Promise<boolean> {
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), timeoutMilliseconds);
  try {
    const response = await fetch(`${apiBaseUrlFor(serverAddress)}/actuator/health`, { signal: abort.signal });
    if (!response.ok) return false;
    const body: unknown = await response.json();
    return typeof body === 'object' && body !== null && (body as { status?: unknown }).status === 'UP';
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}
