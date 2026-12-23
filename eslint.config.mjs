import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const firebaseRulesPlugin = require('@firebase/eslint-plugin-security-rules');

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'backups/**/*', '.gmp_cache/**/*'],
  },
  firebaseRulesPlugin.flatRecommended,
];
