const moduleNameMapper = { "\\.css$": "identity-obj-proxy" };

module.exports = {
  collectCoverageFrom: ["src/**/*.{js,jsx}", "server/**/*.js", "!src/main.jsx", "!server/index.js", "!**/__tests__/**"],
  projects: [
    {
      displayName: "web",
      testEnvironment: "jsdom",
      roots: ["<rootDir>/src"],
      testMatch: ["**/*.test.{js,jsx}"],
      setupFiles: ["<rootDir>/src/polyfills.js"],
      setupFilesAfterEnv: ["<rootDir>/src/setupTests.js"],
      moduleNameMapper,
    },
    {
      displayName: "server",
      testEnvironment: "node",
      roots: ["<rootDir>/server"],
      testMatch: ["**/*.test.js"],
    },
  ],
};
