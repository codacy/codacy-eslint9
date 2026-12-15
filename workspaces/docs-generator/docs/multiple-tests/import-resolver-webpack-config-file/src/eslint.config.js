import importPlugin from 'eslint-plugin-import'

export default [
  {
    plugins: {
      import: importPlugin
    },
    settings: {
      'import/resolver': {
        webpack: {
          config: 'webpack.config.cjs'
        }
      }
    },
    rules: {
      'import/no-cycle': 'error',
      'import/no-unresolved': 'error'
    }
  }
]
