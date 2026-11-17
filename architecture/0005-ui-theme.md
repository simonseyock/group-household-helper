# 0005 — UI theme: React Native Paper (Material Design 3) with generated light and dark color schemes

## Status

Accepted

## Context

The Expo client ([0004](0004-tech-stack.md)) serves both the Android app and the web UI from one codebase. Before the first real screens (#7, #8) are built, the app needs a shared visual foundation, so features don't each invent their own styles:

- a set of UI components (buttons, text fields, lists, dialogs)
- colors, typography, spacing and icons
- light and dark mode
- one place where these theme settings live

Constraints:

- **Both platforms:** every component must work on Android and in the browser through react-native-web.
- **Offline:** the Android app works offline ([0003](0003-offline-first-sync.md)), so nothing may load from the internet at runtime (no web fonts from a CDN, for example).
- **Feel:** a calm, friendly look. The palette will change as the app evolves, so this decision fixes how colors are defined, not which colors are used.

## Decision

### Component library

Use **React Native Paper** (v5, Material Design 3) for UI components and theming. Features build their screens from Paper components (`Button`, `TextInput`, `List`, `Card`, `Dialog`, `Appbar`, …) and only write custom components when Paper has no fitting one.

### Colors

- The palette is defined by three **seed colors**: a primary (main) color and two accents (secondary and tertiary).
- A full Material Design 3 color scheme for **light** and for **dark** is generated from these seeds with Google's Material color utilities (the same algorithm as the Material Theme Builder). The generated schemes are committed as a static file, so they aren't computed at runtime.
- **This ADR doesn't fix the seed values.** They live in the client's theme code and can change at any time without a new ADR. The starting palette is green with orange and purple accents.
- No dynamic "Material You" colors from the phone's wallpaper. The app always uses its own palette, so it looks the same on Android and on the web.

### Light and dark mode

- Both themes ship.
- The app follows the system setting of the phone or browser (`useColorScheme()`).
- `app.json` changes from `userInterfaceStyle: "light"` to `"automatic"`.
- A manual override in the app's settings may come later. It isn't part of this decision.

### Typography, spacing and icons

- **Typography:** Paper's Material Design 3 type scale with the **system font** (Roboto on Android, the browser's system font on the web). No custom font is bundled for now.
- **Spacing:** a 4-point scale (`xs` 4, `sm` 8, `md` 16, `lg` 24, `xl` 32), added to the theme object.
- **Icons:** Material Community Icons via `@expo/vector-icons`, which Paper uses by default. The icon font ships with the app, so icons work offline.

### Where the theme lives

```
client/src/theme/
  colors.ts   generated light and dark color schemes (do not edit by hand)
  index.ts    lightTheme and darkTheme (Paper's MD3 themes + our colors + spacing),
              the AppTheme type and a useAppTheme() hook
```

- The root component wraps the app in Paper's `PaperProvider` with the theme matching the system color scheme.
- Features read colors and spacing through `useAppTheme()`. Hard-coded colors in feature code are not allowed.
- A small script regenerates `colors.ts` from the seed colors, with the command documented in `client/`. Changing the palette means changing the seeds and rerunning it.

## Rationale

- **Paper over NativeWind + gluestack-ui:**
  - Paper ships complete, accessible components with theming built in.
  - NativeWind needs Tailwind plus Babel/Metro setup, and gluestack's copy-in components become our own code to maintain.
  - The flexibility of a fully custom look isn't needed for a household tool.
- **Paper over Tamagui:** Tamagui's compiler and token system are powerful, but they are the most complex to set up and learn. That cost doesn't pay off at this app's size.
- **Paper over our own components:** building inputs, dialogs, lists and their accessibility from scratch would slow down every feature.
- **Material Design 3 fits Android,** which is the main client ([0002](0002-client-platforms.md)). Its color system turns three seed colors into consistent, contrast-checked light and dark palettes, so dark mode needs no hand-designed shades, and changing the palette later is cheap.
- **Follow the system setting for dark mode:** deciding this now is cheap. Adding dark mode later would mean revisiting every screen.
- **System font and bundled icons** keep the app small and fully offline.

## Consequences

- **Material look on the web too:** the web UI looks like an Android app, not a typical website. That's acceptable for a household tool and keeps both clients consistent.
- **New dependencies** in `client/`:
  - `react-native-paper`
  - `react-native-safe-area-context`
  - `@expo/vector-icons` (part of Expo)
  - `@material/material-color-utilities`, only for the generation script

  We depend on Paper's maintainers (Callstack) keeping it compatible with new React Native and Expo versions.
- **Navigation:** when navigation is added (for example React Navigation), its theme has to be derived from the Paper theme (Paper's `adaptNavigationTheme`), so headers and backgrounds match.
- **Palette changes are cheap:** only the three seeds change and the script reruns. Switching to a different component library later would mean reworking every screen.
- **Tests:** component tests (#9) render screens inside the `PaperProvider` with a theme.
