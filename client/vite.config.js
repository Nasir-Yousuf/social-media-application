import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('learningCurriculum')) {
            return 'curriculum-data';
          }
          if (id.includes('node_modules')) {
            if (id.includes('@react-three') || id.includes('troika-three-text') || id.includes('three-stdlib') || id.includes('/three/') || id.includes('\\three\\')) {
              return 'vendor-three';
            }
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'vendor-react';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('@noble')) {
              return 'vendor-crypto';
            }
            if (id.includes('socket.io-client') || id.includes('livekit-client')) {
              return 'vendor-realtime';
            }
            if (id.includes('prismjs') || id.includes('highlight') || id.includes('monaco')) {
              return 'vendor-syntax';
            }
            return 'vendor-libs';
          }
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5180',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:5180',
        ws: true,
        changeOrigin: true,
      },
    },
  },
});
