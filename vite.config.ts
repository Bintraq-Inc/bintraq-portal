import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig(({ mode }) => {
  const target = loadEnv(mode, process.cwd(), '').VITE_DEV_PROXY_TARGET || 'http://localhost:8000';
  return {
    server: {
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
          // Django checks Origin on unsafe requests; make the proxied request same-origin with the API.
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              if (proxyReq.getHeader('origin')) proxyReq.setHeader('origin', target);
            });
          },
        },
      },
    },
    test: { environment: 'jsdom' },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
  };
});
