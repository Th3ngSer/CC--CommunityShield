import nextJest from 'next/jest.js';

const createConfig = nextJest({ dir: import.meta.dirname });

export default createConfig({
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  modulePathIgnorePatterns: ['<rootDir>/.next/'],
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/**/*.spec.ts', '<rootDir>/tests/**/*.spec.tsx'],
});
