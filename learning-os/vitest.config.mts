import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: { include: ['src/core/**', 'supabase/functions/_shared/**'], thresholds: { lines: 90, branches: 80 } },
  },
});
