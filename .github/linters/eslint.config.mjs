import defaultConfig from '/action/lib/.automation/eslint.config.mjs';

export default [
  ...defaultConfig,
  {
    files: ['**/*.{ts,cts,mts,tsx}'],
    rules: {
      'n/no-extraneous-import': 'off',
      'n/no-missing-import': 'off',
      'n/no-unsupported-features/node-builtins': 'off',
    },
  },
];
