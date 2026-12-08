import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      // The platform design-system package is not published; this local module
      // provides the same component API so the app can be hosted anywhere.
      '@instinct/files': path.resolve(__dirname, 'src/ds.tsx'),
    },
  },
  build: { outDir: 'docs', assetsDir: 'assets' },
});
