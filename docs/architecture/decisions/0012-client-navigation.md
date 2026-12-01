# 0012 — Client navigation: a start screen with sub-apps, routed with Expo Router

## Status

Accepted

## Context

Until now the client ([0004](0004-tech-stack.md)) rendered a single screen. Milestone 1 brings several features, and later milestones add more (receipts, payments, calendar, tasks). The user's picture of the app:

- The app opens on a **start screen** with big buttons that are easy to reach, one for each feature. Each button opens its own **sub-app**. The first ones are **Buy**, **Order** and **Storage**.
- You don't move directly from one sub-app to another. You go back to the start screen.
- A sub-app can have several screens.
- On the web, each sub-app has its own URL, and reloading or bookmarking it opens that sub-app.
- The app always opens on the start screen when it's launched. During a shopping trip the app is expected to stay open.
- For now the start screen shows only the buttons. Todos or notifications may come later.

## Decision

- **Expo Router** for navigation, on Android and on the web.
- **Structure:** one stack. The start screen is at `/`, and each sub-app is a folder below it (`app/buy/`, `app/order/`, `app/storage/`). A sub-app's further screens go into its folder (for example `app/buy/trip.tsx` at `/buy/trip`). There are no tabs or drawers.
- **Back** always leads towards the start screen. A sub-app opened directly by its URL still has the start screen below it (`initialRouteName: 'index'`).
- **File layout:** route files in `client/app/` only re-export a screen. Screens and their logic stay in feature folders under `client/src/`.
- **Look:** every screen's header is a Paper `Appbar`, with a back button where there's a way back. The navigation theme takes its colors from the Paper theme ([0005](0005-ui-theme.md)).
- **Web:** exported as a single-page app (`web.output: "single"`). nginx already serves `index.html` for every path that isn't a file.

## Rationale

- **Expo Router over React Navigation used directly:** every sub-app needs a URL. Expo Router derives the URLs from the files, so there is no separate path table to keep in step with the navigators by hand. It is built on React Navigation, so the behaviour on the device is the same. Chosen by the user.
- **One stack, no tabs:** without direct moves between sub-apps, the start screen is the only hub, and a stack gives the back behaviour that matches.
- **Thin route files:** features stay together in `src/`, and the router's fixed `app/` folder holds only the URL structure.

## Consequences

- The client's entry point is `expo-router/entry`. `App.tsx` and `index.ts` are gone, and the providers live in `app/_layout.tsx`.
- New dependencies: `expo-router`, `expo-linking`, `expo-constants`, `react-native-screens`.
- The app is more tied to Expo's conventions than before. If Expo is ever dropped, the routes have to be rewritten as React Navigation navigators. The screens in `src/` stay as they are.
- Paper's `adaptNavigationTheme()` doesn't accept the theme type of Expo Router's bundled React Navigation, so the colors are mapped by hand in `client/src/navigation/`.
- Navigation tests render the real routes with `renderRouter` from `expo-router/testing-library`.
- Adding a sub-app means a folder in `app/`, a button on the start screen and a title in the root layout.
