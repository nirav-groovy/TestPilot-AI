/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  collectCoverage: true,
  coverageReporters: ['json-summary', 'text', 'lcov'],
  testMatch: ['**/*.test.ts'],
  collectCoverageFrom: [
    'src/**/*.{ts,js}',
    'core/**/*.{ts,js}',
    'utils/**/*.{ts,js}',
    '!**/node_modules/**',
    '!**/dist/**',
  ],
};
