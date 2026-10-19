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
    },
  },
  // Pre-existing main lint failures (#8 / #10 case B): warn only in the files
  // that fail on main @ 77011b5. Cleanup tracked in #9. 13 files → 15 warnings.
  {
    files: [
      'src/contexts/AuthContext.tsx',
      'src/contexts/CurrencyContext.tsx',
      'src/contexts/PortfolioContext.tsx',
      'src/features/auth/AuthLayout.tsx',
    ],
    rules: {
      'react-refresh/only-export-components': 'warn',
    },
  },
  {
    files: [
      'src/features/bank/GmailConnectionCard.tsx',
      'src/features/bank/useBankData.ts',
      'src/features/family/FamilyMemberCard.tsx',
      'src/features/family/FamilyNetWorth.tsx',
      'src/features/family/FamilyPage.tsx',
      'src/features/overview/OverviewPage.tsx',
      'src/features/portfolio/HoldingForm.tsx',
    ],
    rules: {
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
  {
    files: ['src/features/bank/GmailOAuthCallback.tsx'],
    rules: {
      'react-hooks/immutability': 'warn',
    },
  },
  {
    files: ['src/features/marketing/sections/Problem.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'warn',
    },
  },
);
