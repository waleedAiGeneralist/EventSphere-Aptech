import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy /api to a local backend when one is running (typical Express port).
// Pages fall back to src/data when those routes are absent.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
