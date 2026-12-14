import { defineConfig } from 'vitest/config';

// Unit tests live next to the code they test, named *.test.ts.
export default defineConfig({
  test: { include: ['src/**/*.test.ts', 'shared/**/*.test.ts', 'server/**/*.test.ts'] },
});
