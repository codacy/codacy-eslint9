const missingPlugin = require('eslint-plugin-codacy-missing')
const missingConfig = require('@codacy-missing/eslint-config/flat')

module.exports = [
  ...missingConfig,
  {
    files: ['**/*.js'],
    plugins: { 'codacy-missing': missingPlugin },
    rules: {
      'codacy-missing/some-rule': 'error',
      eqeqeq: 'error'
    }
  }
]
