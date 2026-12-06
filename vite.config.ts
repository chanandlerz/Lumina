import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    exclude: ['onnxruntime-node', 'sharp'],
  },
  resolve: {
    alias: {
      'onnxruntime-node': 'data:text/javascript,export default {}',
      sharp: 'data:text/javascript,export default {}',
    },
  },
  build: {
    target: 'esnext',
    sourcemap: false,
  },
});
