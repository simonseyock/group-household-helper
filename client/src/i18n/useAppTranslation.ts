import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { isLanguage, type Language } from '.';
import type { MessageArgs, MessageKey } from './locales/messages';

export type { MessageKey };

/** Translates a key. Only known keys compile, and a text with {{placeholders}} needs a value for each. */
export type Translate = <K extends MessageKey>(key: K, ...args: MessageArgs<K>) => string;

/**
 * A text to show later, such as an error kept in state. It holds the key and placeholder values, not the
 * translated string, so it is translated when rendered and follows a language switch. Create it with
 * message().
 */
export type Message = { readonly key: MessageKey; readonly params?: Record<string, string | number> } & {
  readonly __message: unique symbol;
};

/** A text to translate when it is shown, checked like Translate. */
export function message<K extends MessageKey>(key: K, ...args: MessageArgs<K>): Message {
  return { key, params: args[0] } as unknown as Message;
}

/**
 * The app's typed access to its texts (ADR 0013). Use this instead of react-i18next's useTranslation().
 * The component re-renders when the language changes, and only then does `t` change. Keep `t` out of
 * the dependencies of effects that fetch data, or switching the language refetches: keep a Message in
 * state instead of a translated string.
 */
export function useAppTranslation(): { t: Translate; translate: (message: Message) => string; language: Language } {
  const { t, i18n } = useTranslation();
  // Keys and placeholders are checked by Translate; i18next itself only needs the key and the values.
  // Stable until the language changes, like i18next's own t, so it can be a hook dependency.
  const typedT = useCallback<Translate>(
    (key, ...args) => {
      const plainKey: string = key;
      return t(plainKey, { ...args[0] });
    },
    [t],
  );
  const translate = useCallback((m: Message) => t(m.key as string, { ...m.params }), [t]);
  return { t: typedT, translate, language: isLanguage(i18n.language) ? i18n.language : 'en' };
}
