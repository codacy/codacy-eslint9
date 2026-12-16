import typescriptEslint from '@typescript-eslint/eslint-plugin'
import missingPlugin from 'eslint-plugin-codacy-missing'
import missingConfig from '@codacy-missing/eslint-config'

export default [
  ...missingConfig,
  missingPlugin.configs.recommended,
  {
    files: ['**/*.js'],
    plugins: {
      '@typescript-eslint': typescriptEslint,
      'codacy-missing': missingPlugin
    },
    rules: {
      ...missingPlugin.configs.recommended.rules,
      '@typescript-eslint/ban-types': 'error',
      'codacy-missing/some-rule': 'error',
      eqeqeq: 'error'
    }
  }
]
