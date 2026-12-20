import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['src/logic/**/*.ts', 'server/**/*.ts'],
      exclude: ['**/*.d.ts'],
      thresholds: {
        lines: 60,
        functions: 60,
        statements: 60,
      },
    },
  },
});
