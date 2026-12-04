// The app's languages (ADR 0013): English, German and Spanish, with English as the default and fallback.
// The device or browser language is followed unless the member chose one by hand on this device.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { de } from './locales/de';
import { en } from './locales/en';
import { es } from './locales/es';

export const languages = ['en', 'de', 'es'] as const;
export type Language = (typeof languages)[number];

/** Each language's name in that language, as the language button lists them. */
export const languageNames: Record<Language, string> = { en: 'English', de: 'Deutsch', es: 'Español' };

/** Where a manual choice is remembered. On the web, AsyncStorage keeps it in localStorage under this key. */
const STORAGE_KEY = 'language';

const i18n = createInstance();

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (languages as readonly string[]).includes(value);
}

/** The first preferred language the app supports, or English. */
export function detectLanguage(preferred: (string | null)[] = getLocales().map((locale) => locale.languageCode)): Language {
  return preferred.find(isLanguage) ?? 'en';
}

/**
 * On the web the choice can be read synchronously, so the page doesn't flash in another language.
 * Where site data is blocked, even touching `localStorage` throws, and then there is no saved choice.
 */
function savedLanguageOnWeb(): Language | null {
  try {
    const saved = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
    return isLanguage(saved) ? saved : null;
  } catch {
    return null;
  }
}

/** Whether a language chosen by hand is in effect, so the device language isn't followed. */
let manualChoice = false;
/** Whether the member chose a language in this session, which a later restore must not undo. */
let chosenThisSession = false;

i18n.on('languageChanged', (language) => {
  if (typeof document !== 'undefined') document.documentElement.lang = language;
});

const savedOnWeb = savedLanguageOnWeb();
manualChoice = savedOnWeb !== null;

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, de: { translation: de }, es: { translation: es } },
  lng: savedOnWeb ?? detectLanguage(),
  fallbackLng: 'en',
  supportedLngs: languages,
  interpolation: { escapeValue: false },
});

/**
 * Applies a language chosen by hand earlier on this device, if any (needed on Android). A choice made
 * in this session wins over it, even if it came while the stored one was still being read.
 */
export async function restoreLanguage(): Promise<void> {
  if (chosenThisSession) return;
  const saved = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
  if (chosenThisSession || !isLanguage(saved)) return;
  manualChoice = true;
  if (saved !== i18n.language) await i18n.changeLanguage(saved);
}

/** Switches the language and remembers the choice on this device, if the device lets it. */
export async function chooseLanguage(language: Language): Promise<void> {
  chosenThisSession = true;
  manualChoice = true;
  await i18n.changeLanguage(language);
  await AsyncStorage.setItem(STORAGE_KEY, language).catch(() => {});
}

/**
 * Follows the device or browser languages (most preferred first) when they change while the app runs,
 * unless a language was chosen by hand.
 */
export async function followDeviceLanguage(preferred: (string | null)[]): Promise<void> {
  if (manualChoice) return;
  const detected = detectLanguage(preferred);
  if (detected !== i18n.language) await i18n.changeLanguage(detected);
}

/** Forgets the choices of this session. For tests only, which share the module between them. */
export function resetLanguageChoiceForTests(): void {
  manualChoice = false;
  chosenThisSession = false;
}

export default i18n;
