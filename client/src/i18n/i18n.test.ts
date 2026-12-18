import AsyncStorage from '@react-native-async-storage/async-storage';

import i18n, {
  chooseLanguage,
  detectLanguage,
  followDeviceLanguage,
  resetLanguageChoiceForTests,
  restoreLanguage,
} from '.';
import { de } from './locales/de';
import { en } from './locales/en';
import { es } from './locales/es';

/** The {{placeholders}} in every text, so translations keep them. */
function placeholders(messages: object): Record<string, string[]> {
  const flat: Record<string, string[]> = {};
  const walk = (node: object, prefix: string) => {
    for (const [key, value] of Object.entries(node)) {
      if (typeof value === 'object') walk(value, `${prefix}${key}.`);
      else flat[`${prefix}${key}`] = [...String(value).matchAll(/{{(\w+)}}/g)].map((m) => m[1]).sort();
    }
  };
  walk(messages, '');
  return flat;
}

test.each([
  [['de'], 'de'],
  [['es'], 'es'],
  [['en'], 'en'],
  [['fr', 'de'], 'de'],
  [['fr', null], 'en'],
  [[], 'en'],
])('detects %j as %s', (preferred, expected) => {
  expect(detectLanguage(preferred)).toBe(expected);
});

test.each([
  ['de', de],
  ['es', es],
])('%s keeps the English placeholders in every text', (_, messages) => {
  // Missing or extra keys are compile errors (Messages); placeholders inside a text are checked here.
  expect(placeholders(messages)).toEqual(placeholders(en));
});

test('a chosen language is applied and remembered on the device', async () => {
  await chooseLanguage('es');

  expect(i18n.t('storage.addPlace')).toBe('Añadir lugar');
  expect(await AsyncStorage.getItem('language')).toBe('es');

  // The next start of the app.
  resetLanguageChoiceForTests();
  await i18n.changeLanguage('en');
  await restoreLanguage();
  expect(i18n.language).toBe('es');
});

test('a language chosen while the saved one is still being read is not undone', async () => {
  await AsyncStorage.setItem('language', 'de');

  const restoring = restoreLanguage();
  await chooseLanguage('es');
  await restoring;

  expect(i18n.language).toBe('es');
  expect(await AsyncStorage.getItem('language')).toBe('es');
});

test('storage failures leave the language usable', async () => {
  jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('storage broken'));
  await expect(restoreLanguage()).resolves.toBeUndefined();
  expect(i18n.language).toBe('en');

  jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('storage broken'));
  await expect(chooseLanguage('de')).resolves.toBeUndefined();
  expect(i18n.language).toBe('de');
});

test('a device language change is followed unless a language was chosen by hand', async () => {
  await followDeviceLanguage(['fr', 'de']);
  expect(i18n.language).toBe('de');

  await chooseLanguage('es');
  await followDeviceLanguage(['en']);
  expect(i18n.language).toBe('es');
});

test('a language chosen by hand in an earlier session also wins over the device language', async () => {
  await AsyncStorage.setItem('language', 'es');
  await restoreLanguage();

  await followDeviceLanguage(['de']);

  expect(i18n.language).toBe('es');
});

describe('on the web with site data blocked', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

  beforeEach(() => {
    // Chrome with "Block all cookies": even reading the global throws.
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError: Access is denied for this document.');
      },
    });
  });

  afterEach(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  test('the app still starts, in the detected language', () => {
    jest.isolateModules(() => {
      // A fresh copy of the module, loaded while localStorage throws. Jest can't run import() here.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const isolated: typeof import('.') = require('.');
      expect(isolated.default.language).toBe(isolated.detectLanguage());
    });
  });
});
