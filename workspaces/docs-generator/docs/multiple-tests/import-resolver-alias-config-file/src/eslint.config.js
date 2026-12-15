import importPlugin from 'eslint-plugin-import'

export default [
  {
    plugins: {
      import: importPlugin
    },
    settings: {
      'import/resolver': {
        alias: {
          map: [['@shared', './shared']],
          extensions: ['.js']
        }
      }
    },
    rules: {
      'import/no-cycle': 'error',
      'import/no-unresolved': 'error'
    }
  }
]
