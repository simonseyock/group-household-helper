import AsyncStorage from '@react-native-async-storage/async-storage';

import i18n, { chooseLanguage, detectLanguage, restoreLanguage } from '.';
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

  await i18n.changeLanguage('en');
  await restoreLanguage();
  expect(i18n.language).toBe('es');
});
