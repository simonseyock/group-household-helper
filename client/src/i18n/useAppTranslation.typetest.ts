// Compile-time checks of the typed texts (ADR 0013), run by `npm run typecheck`. Each @ts-expect-error
// fails the typecheck if the line it marks ever compiles. Nothing imports this file.
import { de } from './locales/de';
import type { Messages } from './locales/messages';
import { message, type Message, type Translate } from './useAppTranslation';

declare const t: Translate;

t('storage.addPlace');
t('storage.nameTaken', { name: 'Fridge' });

// @ts-expect-error: unknown key
t('storage.nope');
// @ts-expect-error: a text with a placeholder needs its value
t('storage.nameTaken');
// @ts-expect-error: wrong placeholder name
t('storage.nameTaken', { place: 'Fridge' });
// @ts-expect-error: a language missing a key
export const missingKey: Messages = { ...de, storage: { addPlace: 'Ort hinzufügen' } };

message('storage.loadFailed');
message('storage.nameTaken', { name: 'Fridge' });
// @ts-expect-error: a message with a placeholder needs its value
message('storage.nameTaken');
// @ts-expect-error: a plain string is not a message
export const notAMessage: Message = { key: 'storage.loadFailed' };
