/* ESLint 扁平配置：只做「找错」不做「改风格」，避免和现有写法打架 */
const browser = {
  window: 'readonly', document: 'readonly', localStorage: 'readonly',
  NodeFilter: 'readonly', fetch: 'readonly', console: 'readonly', alert: 'readonly', confirm: 'readonly',
  setTimeout: 'readonly', clearTimeout: 'readonly', URL: 'readonly',
  Blob: 'readonly', FileReader: 'readonly', Image: 'readonly',
  Event: 'readonly', HTMLAnchorElement: 'readonly', getComputedStyle: 'readonly'
};

module.exports = [
  {
    ignores: ['node_modules/**', 'examples/**']
  },
  {
    files: ['js/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: browser
    },
    rules: {
      'no-undef': 'error',
      'no-redeclare': 'error',
      'no-unreachable': 'error',
      'no-dupe-keys': 'error',
      'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^_' }]
    }
  },
  {
    files: ['test/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {
        ...browser,
        RS: 'readonly', require: 'readonly', module: 'readonly',
        process: 'readonly', __dirname: 'readonly', global: 'readonly'
      }
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^_' }]
    }
  }
];
