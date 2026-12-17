import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  publicDir: false,
  build: {
    emptyOutDir: false,
    lib: {
      entry: resolve(root, 'src/content.ts'),
      formats: ['iife'],
      name: 'NoGoContent',
      fileName: () => 'content.js'
    }
  }
});
