module.exports = {
  preset: "jest-expo",
  transformIgnorePatterns: [
    // Transform all React Native and Expo packages - they contain Flow/TypeScript
    "node_modules/(?!(" +
      "react-native|" +
      "@react-native|" +
      "@react-native/js-polyfills|" +
      "expo|" +
      "@expo|" +
      "react-navigation|" +
      "@react-navigation|" +
      "@unimodules|" +
      "unimodules|" +
      "sentry-expo|" +
      "native-base|" +
      "react-native-svg|" +
      "jest-expo" +
      ")/)",
  ],
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleFileExtensions: ["ts", "tsx", "js", "jsx"],
  testMatch: ["**/__tests__/**/*.(ts|tsx|js)", "**/*.(test|spec).(ts|tsx|js)"],
  collectCoverageFrom: [
    "**/*.{ts,tsx}",
    "!**/*.d.ts",
    "!**/node_modules/**",
    "!**/.expo/**",
    "!**/dist/**",
  ],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  testEnvironment: "node",
};
