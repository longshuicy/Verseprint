import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative paths, so the site works at any GitHub Pages address.
  base: './',
  plugins: [react()],
  test: { setupFiles: ['./tests/setup.ts'] },
});
