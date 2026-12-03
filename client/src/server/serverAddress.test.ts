import { apiBaseUrlFor, parseServerAddress } from './serverAddress';

test.each([
  ['192.168.1.10:8080', 'http://192.168.1.10:8080'],
  ['  http://192.168.1.10:8080/  ', 'http://192.168.1.10:8080'],
  ['HTTPS://Household.Local', 'https://household.local'],
  ['http://10.0.2.2:18080/order?x=1', 'http://10.0.2.2:18080'],
  ['pi-server', 'http://pi-server'],
  ['[fd00::1]:8080', 'http://[fd00::1]:8080'],
])('reads %j as %j', (input, expected) => {
  expect(parseServerAddress(input)).toBe(expected);
});

test.each(['', '   ', 'ftp://192.168.1.10', '192.168.1.10:99999', '192.168.1.10:0', 'http://', 'not an address', 'host:port'])(
  'rejects %j',
  (input) => {
    expect(parseServerAddress(input)).toBeNull();
  },
);

test('the API lives below the server address at /api', () => {
  expect(apiBaseUrlFor('http://192.168.1.10:8080')).toBe('http://192.168.1.10:8080/api');
});
