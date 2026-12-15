import importPlugin from 'eslint-plugin-import'

export default [
  {
    plugins: {
      import: importPlugin
    },
    settings: {
      'import/resolver': {
        'babel-module': {}
      }
    },
    rules: {
      'import/no-cycle': 'error',
      'import/no-unresolved': 'error'
    }
  }
]
