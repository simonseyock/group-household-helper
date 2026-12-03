import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { isLanguage, type Language } from '.';
import type { MessageArgs, MessageKey } from './locales/messages';

export type { MessageKey };

/** Translates a key. Only known keys compile, and a text with {{placeholders}} needs a value for each. */
export type Translate = <K extends MessageKey>(key: K, ...args: MessageArgs<K>) => string;

/**
 * The app's typed access to its texts (ADR 0013). Use this instead of react-i18next's useTranslation().
 * The component re-renders when the language changes, and only then does `t` change.
 */
export function useAppTranslation(): { t: Translate; language: Language } {
  const { t, i18n } = useTranslation();
  // Keys and placeholders are checked by Translate; i18next itself only needs the key and the values.
  // Stable until the language changes, like i18next's own t, so it can be a hook dependency.
  const translate = useCallback<Translate>(
    (key, ...args) => {
      const plainKey: string = key;
      return t(plainKey, { ...args[0] });
    },
    [t],
  );
  return { t: translate, language: isLanguage(i18n.language) ? i18n.language : 'en' };
}
