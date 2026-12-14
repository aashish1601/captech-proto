import { defineConfig } from 'vite';
import path from 'node:path';

export default defineConfig({
  root: path.resolve(process.cwd(), 'preview'),

  server: {
    host: '127.0.0.1',
    port: 3000,
    strictPort: true,
    open: true
  }
});