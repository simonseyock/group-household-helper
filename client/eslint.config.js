// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Build output and generated code: nobody edits these by hand.
    ignores: ['dist/*', 'src/api/generated/**', '**/*.gen.ts', 'src/theme/colors.ts'],
  },
]);
