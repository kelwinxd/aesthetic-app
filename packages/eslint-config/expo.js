import expoConfig from 'eslint-config-expo/flat.js';
import prettier from 'eslint-config-prettier';

/** Expo / React Native app (apps/mobile). */
export default [
  {
    ignores: ['**/node_modules/**', '.expo/**', 'dist/**', 'ios/**', 'android/**', 'expo-env.d.ts'],
  },
  ...expoConfig,
  prettier,
];
