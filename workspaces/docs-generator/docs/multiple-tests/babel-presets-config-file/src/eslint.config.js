import babelParser from '@babel/eslint-parser'

export default [
  {
    files: ['**/*.js', '**/*.jsx'],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          presets: ['@babel/preset-env', '@babel/preset-react']
        }
      }
    },
    rules: {
      eqeqeq: 'error'
    }
  }
]
