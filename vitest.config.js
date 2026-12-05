import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: false,
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['server/src/**/*.js', 'client/src/**/*.{js,jsx}'],
      exclude: ['server/src/index.js', 'client/src/main.jsx'],
      thresholds: {
        'server/src/engine/**/*.js': {
          statements: 85,
          branches: 80,
          functions: 85,
          lines: 85,
        },
        'server/src/validation/**/*.js': {
          statements: 85,
          branches: 80,
          functions: 85,
          lines: 85,
        },
      },
    },
  },
});
