module.exports = {
  testEnvironment: "node",
  transform: { "^.+\\.ts$": ["ts-jest", { isolatedModules: true }] },
  testMatch: ["<rootDir>/tests/**/*.test.ts"],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
  resetMocks: true,
  restoreMocks: true,
  collectCoverageFrom: ["src/**/*.ts", "!src/index.ts", "!src/firebase.ts", "!src/db.ts"],
};
