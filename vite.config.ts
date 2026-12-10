import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

process.env.VITE_SITE_URL = (
  process.env.VITE_SITE_URL || 'https://kotharimetals.vercel.app'
).replace(/\/+$/, '');
process.env.VITE_NOINDEX = process.env.VITE_NOINDEX ?? 'true';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion', 'lenis'],
          gsap: ['gsap'],
          forms: ['react-hook-form', 'zod', '@hookform/resolvers'],
        },
      },
    },
  },
});
