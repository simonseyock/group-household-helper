// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Build output and generated code: nobody edits these by hand.
    ignores: ['dist/*', 'src/api/generated/**', '**/*.gen.ts', 'src/theme/colors.ts'],
  },
  {
    // Texts go through the typed useAppTranslation() (ADR 0013); only src/i18n/ uses react-i18next.
    ignores: ['src/i18n/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [{ name: 'react-i18next', message: 'Use useAppTranslation() from src/i18n instead.' }] },
      ],
    },
  },
]);
