import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export const react = [
  {
    name: 'guild-rules/ignores',
    ignores: [
      '.claude/worktrees',
      '.nitro',
      '.output',
      '.tanstack',
      '.vinxi',
      'dev-dist',
      'dist',
      'src/routeTree.gen.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    name: 'guild-rules/braces',
    files: ['**/*.{ts,tsx,js,mjs}'],
    rules: {
      curly: ['error', 'all'],
    },
  },
  {
    name: 'guild-rules/react',
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
    },
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  {
    name: 'guild-rules/node-scripts',
    files: ['scripts/**/*.{js,mjs}'],
    languageOptions: {
      globals: globals.node,
    },
  },
];
