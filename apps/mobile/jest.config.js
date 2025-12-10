/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.(test|spec).(ts|tsx)'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|expo-|@expo|@unimodules|unimodules-|@react-navigation|@testing-library|@dealdrop/shared)/)',
  ],
  moduleNameMapper: {
    '\\.(png|jpg|jpeg|gif|webp|svg)$': '<rootDir>/jest/__mocks__/fileMock.js',
  },
  // Fix: Use project-local cache directory to avoid issues with temp folder paths containing spaces
  cacheDirectory: '<rootDir>/.jest-cache',
  // Ensure cache directory is created
  clearMocks: true,
  // Use a more reliable temp directory for haste map
  haste: {
    enableSymlinks: false,
  },
};








