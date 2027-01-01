import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative paths, so the site works at any GitHub Pages address.
  base: './',
  // Font chunks inside the stylesheet would be downloaded by everyone, whatever 字体 they chose.
  build: { assetsInlineLimit: 0 },
  plugins: [react()],
  test: { setupFiles: ['./tests/setup.ts'] },
});
