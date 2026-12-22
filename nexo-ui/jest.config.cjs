module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/testes-jest/**/*.test.ts'],
  transform: { '^.+\\.tsx?$': '<rootDir>/testes-jest/transformador.cjs' },
};
