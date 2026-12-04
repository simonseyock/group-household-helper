// Tests find elements by their English names (ADR 0013), whatever the machine's language.
import i18n from './src/i18n';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(async () => {
  await i18n.changeLanguage('en');
});
