// A flat config that lets oxlint own the rules it covers. Every import must
// resolve from /src against the packages bundled in the image.
import oxlint from 'eslint-plugin-oxlint'

export default [
  {
    rules: {
      'no-debugger': 'error',
      eqeqeq: 'error'
    }
  },
  ...oxlint.configs['flat/recommended']
]
