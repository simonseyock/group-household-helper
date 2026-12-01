// Starts the real Docker Compose stack (db, server, web) for the end-to-end tests, isolated from
// any other stack on this machine: its own Compose project name, a free host port and a fresh
// database volume. Everything is removed again afterwards.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      server.close(() => (typeof address === 'object' && address ? resolve(address.port) : reject()));
    });
  });
}

function compose(project: string, port: number, args: string[]) {
  execFileSync('docker', ['compose', '-p', project, ...args], {
    cwd: repoRoot,
    // The test clock lets tests move the server's time forward (POST /api/test/clock/advance).
    env: { ...process.env, WEB_PORT: String(port), TEST_CLOCK: 'true' },
    stdio: 'inherit',
  });
}

async function waitForHealth(baseURL: string, timeoutMs: number) {
  const deadline = Date.now() + timeoutMs;
  let lastError: unknown;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseURL}/api/actuator/health`);
      if (response.ok && (await response.json()).status === 'UP') return;
      lastError = new Error(`health returned ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`Stack at ${baseURL} did not become healthy: ${lastError}`);
}

export async function startStack() {
  const project = `ghh-e2e-${process.pid}`;
  const port = await freePort();
  const baseURL = `http://localhost:${port}`;
  const stop = () => compose(project, port, ['down', '--volumes', '--rmi', 'local', '--remove-orphans']);

  try {
    compose(project, port, ['up', '--detach', '--build']);
    await waitForHealth(baseURL, 180_000);
  } catch (error) {
    stop();
    throw error;
  }
  return { baseURL, stop };
}
