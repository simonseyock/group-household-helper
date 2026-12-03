// The app's languages (ADR 0013): English, German and Spanish, with English as the default and fallback.
// The device or browser language is followed unless the member chose one by hand on this device.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import de from './locales/de.json';
import en from './locales/en.json';
import es from './locales/es.json';

export const languages = ['en', 'de', 'es'] as const;
export type Language = (typeof languages)[number];

/** Each language's name in that language, as the language button lists them. */
export const languageNames: Record<Language, string> = { en: 'English', de: 'Deutsch', es: 'Español' };

/** Where a manual choice is remembered. On the web, AsyncStorage keeps it in localStorage under this key. */
const STORAGE_KEY = 'language';

const i18n = createInstance();

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en };
  }
}

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (languages as readonly string[]).includes(value);
}

/** The first preferred language the app supports, or English. */
export function detectLanguage(preferred: (string | null)[] = getLocales().map((locale) => locale.languageCode)): Language {
  return preferred.find(isLanguage) ?? 'en';
}

/** On the web the choice can be read synchronously, so the page doesn't flash in another language. */
function savedLanguageOnWeb(): Language | null {
  const saved = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
  return isLanguage(saved) ? saved : null;
}

i18n.on('languageChanged', (language) => {
  if (typeof document !== 'undefined') document.documentElement.lang = language;
});

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, de: { translation: de }, es: { translation: es } },
  lng: savedLanguageOnWeb() ?? detectLanguage(),
  fallbackLng: 'en',
  supportedLngs: languages,
  interpolation: { escapeValue: false },
});

/** Applies a language chosen by hand earlier on this device, if any (needed on Android). */
export async function restoreLanguage(): Promise<void> {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  if (isLanguage(saved) && saved !== i18n.language) await i18n.changeLanguage(saved);
}

/** Switches the language and remembers the choice on this device. */
export async function chooseLanguage(language: Language): Promise<void> {
  await i18n.changeLanguage(language);
  await AsyncStorage.setItem(STORAGE_KEY, language);
}

export default i18n;
