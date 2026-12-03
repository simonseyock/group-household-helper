import type { en } from './en';

/** The shape of the English texts with plain strings: every other language must have exactly these keys. */
type Widen<T> = { readonly [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };

export type Messages = Widen<typeof en>;

/** Every text's key, e.g. "storage.addPlace". */
export type MessageKey = Leaves<typeof en>;

type Leaves<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : Leaves<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

/** The English text of a key, as a literal type. */
type TextOf<T, K extends string> = K extends `${infer Head}.${infer Rest}`
  ? Head extends keyof T
    ? TextOf<T[Head], Rest>
    : never
  : K extends keyof T
    ? T[K]
    : never;

/** The names of the {{placeholders}} in a text. */
type Placeholders<S> = S extends `${string}{{${infer Name}}}${infer Rest}` ? Name | Placeholders<Rest> : never;

/** The arguments after the key: none for a text without placeholders, otherwise a value for each one. */
export type MessageArgs<K extends MessageKey> = [Placeholders<TextOf<typeof en, K>>] extends [never]
  ? []
  : [params: Record<Placeholders<TextOf<typeof en, K>>, string | number>];
