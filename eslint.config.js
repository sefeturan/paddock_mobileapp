// ESLint flat config, following https://docs.expo.dev/guides/using-eslint/
// Prettier owns formatting, so eslint-config-prettier turns off every rule that would conflict with it.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: ['dist/*', '.expo/*', 'ios/*', 'android/*', 'coverage/*'],
  },
]);
