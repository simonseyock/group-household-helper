import { checkServer } from './checkServer';

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

const jsonResponse = (status: number, body: unknown) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;

test('a household server reports UP on its health endpoint', async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, { status: 'UP' }));

  await expect(checkServer('http://10.0.2.2:8080')).resolves.toBe(true);
  expect(fetchMock).toHaveBeenCalledWith('http://10.0.2.2:8080/api/actuator/health', expect.anything());
});

test.each([
  ['an unhealthy server', jsonResponse(503, { status: 'DOWN' })],
  ['another web server', jsonResponse(404, '<html></html>')],
  ['a JSON answer without status', jsonResponse(200, ['not health'])],
])('%s is not a household server', async (_, response) => {
  fetchMock.mockResolvedValue(response);

  await expect(checkServer('http://10.0.2.2:8080')).resolves.toBe(false);
});

test('no answer is not a household server', async () => {
  fetchMock.mockRejectedValue(new TypeError('Network request failed'));

  await expect(checkServer('http://10.0.2.2:8080')).resolves.toBe(false);
});

test('gives up after the timeout', async () => {
  fetchMock.mockImplementation(
    (_url: string, { signal }: { signal: AbortSignal }) =>
      new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(new Error('aborted')))),
  );

  await expect(checkServer('http://10.0.2.2:8080', { timeoutMilliseconds: 10 })).resolves.toBe(false);
});
