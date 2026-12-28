const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expo,
  { ignores: ['dist/*', 'coverage/*', 'supabase/functions/tutor/*'] },
  {
    rules: {
      'react/no-unescaped-entities': 'off',
      // These three only matter with React Compiler, which this project does not use.
      'react-hooks/purity': 'off', 'react-hooks/refs': 'off', 'react-hooks/set-state-in-effect': 'off',
    },
  },
]);
