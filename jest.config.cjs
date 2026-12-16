module.exports = {
  testEnvironment: 'jsdom',
  transform: { '^.+\\.[jt]sx?$': 'babel-jest' },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  moduleNameMapper: { '\\.(css|less|scss)$': '<rootDir>/tests/styleMock.cjs' },
  testMatch: ['**/tests/**/*.test.[jt]s?(x)'],
  clearMocks: true,
};
