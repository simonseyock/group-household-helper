import AsyncStorage from '@react-native-async-storage/async-storage';

import i18n, { chooseLanguage, detectLanguage, restoreLanguage } from '.';
import de from './locales/de.json';
import en from './locales/en.json';
import es from './locales/es.json';

/** All keys of a locale file, e.g. "storage.addPlace". */
function keys(messages: object, prefix = ''): string[] {
  return Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'object' ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
}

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
])('%s has exactly the English keys and placeholders', (_, messages) => {
  expect(keys(messages).sort()).toEqual(keys(en).sort());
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
