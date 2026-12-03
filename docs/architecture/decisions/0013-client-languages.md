# 0013 — Client languages: English, German and Spanish with i18next

## Status

Accepted

## Context

The app should be multilingual: at least English, German and Spanish (#85). Households mix languages, and members may share a device. Nothing covered languages before. Languages are a feature, not a principle in [MISSION.md](../../../MISSION.md).

## Decision

- **Languages:** English, German and Spanish. **English is the default** and the fallback for any key or language that's missing.
- **Detection:** the app follows the device language on Android and the browser's preferred languages on the web (`expo-localization`). It takes the first preferred language it supports, so a browser set to French, then German, shows German. If none is supported, it shows English.
- **Manual switch:** a small language button in the app bar of every screen. It opens a dropdown on wide screens (600 dp and more) and a dialog on phones, listing the languages, each in its own language. A manual choice overrides detection and is **remembered on the device** (AsyncStorage, which is `localStorage` on the web). Remembering it with the member's profile may come once accounts exist ([0007](0007-members-devices-admins.md)).
- **What's translated:** only the app's own texts. User data, such as places and items, stays as typed.
- **Library:** `i18next` with `react-i18next`. One TypeScript file per language in `client/src/i18n/locales/`, the English file (`en.ts`) being the source. The other languages are typed against it, so a missing or extra key is a compile error. Screens use `useAppTranslation()`, a typed wrapper around `useTranslation()`: only known keys compile, and a text with `{{placeholders}}` needs a value for each. Lint forbids importing `react-i18next` outside `src/i18n/`.
- **Texts:** the agent drafts German and Spanish, and the user checks them in the PR.
- **Tests:** unit and e2e tests run in English. A dedicated e2e test checks detection (browser locale) and switching, including that the choice survives a reload.
- On the web, `<html lang>` follows the current language.

## Rationale

- **Device language first:** most members never need to touch the switch.
- **Choice on the device:** there are no accounts yet, and it works the same on a shared kitchen tablet as on a personal phone.
- **i18next:** the most common choice in React Native, with plurals and placeholders built in. Chosen by the user.
- **English as source and fallback:** a missing German or Spanish text shows English rather than a raw key.

## Consequences

- Every new text in a screen goes into all three locale files. A missing key is a compile error, and a unit test fails when a German or Spanish text drops a placeholder of the English one. Whether a text reads well is checked in review.
- Tests find elements by their English names, so tests set up i18n in English.
- Two new runtime dependencies (`i18next`, `react-i18next`) plus two Expo modules (`expo-localization`, `@react-native-async-storage/async-storage`).
