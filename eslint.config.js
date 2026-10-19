import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

// Stays on typescript-eslint `recommended` (not `recommendedTypeChecked`).
// Enabling type-checked rules would require projectService/parserOptions.project
// and would pile on top of existing react-hooks / react-refresh debt — see
// docs/migration/findings/P6.md. Revisit after G2 is green on recommended.

export default tseslint.config(
  { ignores: ['build', '.kilo'] },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    extends: [
      tseslint.configs.recommended,
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // Pre-existing app debt (contexts re-export hooks; legacy effects). Warn so `npm run ci` can gate new work.
      'react-refresh/only-export-components': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/immutability': 'warn',
    },
  },
);
