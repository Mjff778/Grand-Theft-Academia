import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative base so the build also works from a GitHub Pages sub-path.
  base: './',
  test: {
    include: ['src/**/*.test.ts', 'tools/**/*.test.ts'],
    environment: 'node',
  },
});
