/**
 * A server address is the household's web address: what opens the web UI in a browser, for example
 * `http://192.168.1.10:8080`. The API lives below it at `/api`, as nginx in the `web` container
 * forwards it. The same form will later come from the household's QR code (#101, #102).
 */

const addressPattern = /^(?:(https?):\/\/)?([a-z0-9-]+(?:\.[a-z0-9-]+)*|\[[0-9a-f:.]+\])(?::(\d{1,5}))?(?:[/?#].*)?$/i;

/**
 * Reads a typed address into its canonical form `scheme://host[:port]`, or null if it isn't one.
 * The scheme defaults to `http` (the household server runs on the local network without TLS), and
 * a path after the host is dropped, so a pasted web UI link works too.
 */
export function parseServerAddress(input: string): string | null {
  const match = addressPattern.exec(input.trim());
  if (!match) return null;
  const [, scheme = 'http', host, port] = match;
  if (port !== undefined) {
    const portNumber = Number(port);
    if (portNumber < 1 || portNumber > 65535) return null;
    return `${scheme.toLowerCase()}://${host.toLowerCase()}:${portNumber}`;
  }
  return `${scheme.toLowerCase()}://${host.toLowerCase()}`;
}

/** The API's base URL for a server address from parseServerAddress. */
export function apiBaseUrlFor(serverAddress: string): string {
  return `${serverAddress}/api`;
}
