// ESLint settings. The sources are plain scripts that share names across files, so the linter
// checks the joined bundle built by build.py (build/app.js) instead of each file alone.

const BROWSER_GLOBALS = [
  'window',
  'document',
  'localStorage',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'setTimeout',
  'clearTimeout',
  'console',
  'Blob',
  'URL',
  'URLSearchParams',
  'FileReader',
  'getComputedStyle',
  'navigator',
  'matchMedia',
  'location',
  'Intl',
];

const NODE_GLOBALS = ['require', 'module', 'process', 'console', '__dirname'];

const readonly = names => Object.fromEntries(names.map(name => [name, 'readonly']));

const COMMON_RULES = {
  'no-undef': 'error',
  'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }],
  'no-redeclare': 'error',
  'no-var': 'error',
  'prefer-const': 'warn',
  eqeqeq: ['warn', 'smart'],
};

module.exports = [
  {
    files: ['build/app.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {
        ...readonly(BROWSER_GLOBALS),
        claude: 'readonly', // runtime of claude.ai artifacts; absent elsewhere
        LOCALE_MESSAGES: 'readonly', // locale injected by build.py for Node
      },
    },
    rules: COMMON_RULES,
  },
  {
    // development tools and settings, run by Node
    files: ['tools/**/*.js', 'eslint.config.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'commonjs', globals: readonly(NODE_GLOBALS) },
    rules: COMMON_RULES,
  },
  {
    files: ['stryker.config.mjs'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: readonly(['process']) },
    rules: COMMON_RULES,
  },
];
