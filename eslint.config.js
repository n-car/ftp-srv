/* ESLint v9 flat config (CommonJS export) */
const globals = require('globals');
const js = require('@eslint/js');

module.exports = [
  {
    ignores: ['node_modules/**','bower_components/**','dist/**']
  },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
        ...globals.mocha
      }
    },
    rules: {
      'no-unused-expressions': 'off',
      'no-console': 'off'
    }
  }
];
