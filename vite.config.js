import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: 'la-farine-html',
  base: '/',
  build: {
    outDir: 'assets/dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'la-farine-html/assets/main.js'),
        admin: resolve(__dirname, 'la-farine-html/assets/admin.js'),
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
    target: 'es2020',
    minify: 'esbuild',
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'la-farine-html/assets'),
    },
  },
});
