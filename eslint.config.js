import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'
import { layerImports } from './eslint-rules/layer-imports.js'

const MAX_LINES_PER_FILE = 150
const MAX_LINES_PER_FUNCTION = 50

export default tseslint.config(
  { ignores: ['.playwright-mcp', 'dist', 'dist-desktop', 'dev-dist', 'node_modules', 'tools/**/node_modules', 'tools/**/.data', '.claude'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,mjs}'],
    languageOptions: {
      globals: { process: 'readonly', console: 'readonly', URL: 'readonly', Buffer: 'readonly', fetch: 'readonly', setTimeout: 'readonly' },
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked, reactHooks.configs.flat['recommended-latest']],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    plugins: { local: { rules: { 'layer-imports': layerImports } } },
    rules: {
      'local/layer-imports': 'error',
      'max-lines': ['error', { max: MAX_LINES_PER_FILE }],
      'max-lines-per-function': ['error', { max: MAX_LINES_PER_FUNCTION }],
      'no-console': 'error',
      'no-empty': ['error', { allowEmptyCatch: false }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-ignore': true, 'ts-expect-error': true }],
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      // React Hook Form y los onClick aceptan funciones async sin problema.
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
    },
  },
  {
    files: ['src/**/*.test.{ts,tsx}', 'src/infrastructure/supabase/database.types.ts'],
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off' },
  },
  {
    files: ['src/infrastructure/supabase/database.types.ts'],
    rules: { '@typescript-eslint/consistent-type-definitions': 'off' },
  },
)
