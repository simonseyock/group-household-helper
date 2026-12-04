// Tests find elements by their English names (ADR 0013), whatever the machine's language.
import AsyncStorage from '@react-native-async-storage/async-storage';

import i18n, { resetLanguageChoiceForTests } from './src/i18n';

// Native modules Jest can't load get their official in-memory mocks.
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Without a native view to measure, the safe area provider renders nothing. Give it fixed metrics
// unless a test passes its own.
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const { createElement } = jest.requireActual('react');
  const initialMetrics = {
    frame: { x: 0, y: 0, width: 400, height: 800 },
    insets: { top: 0, left: 0, right: 0, bottom: 0 },
  };
  return {
    ...actual,
    SafeAreaProvider: (props: object) => createElement(actual.SafeAreaProvider, { initialMetrics, ...props }),
  };
});

beforeEach(async () => {
  // The AsyncStorage mock keeps its data across the tests in a file, so a language saved by one test
  // would switch the next one. Clear it so tests don't depend on their order.
  await AsyncStorage.clear();
  resetLanguageChoiceForTests();
  await i18n.changeLanguage('en');
});
