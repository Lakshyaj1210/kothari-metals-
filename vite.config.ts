import { statSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

process.env.VITE_SITE_URL = (
  process.env.VITE_SITE_URL || 'https://kotharimetals.vercel.app'
).replace(/\/+$/, '');
process.env.VITE_NOINDEX = process.env.VITE_NOINDEX ?? 'true';

function formatCsrPolicySize(): string {
  try {
    const bytes = statSync(path.resolve(__dirname, 'public/docs/KML-CSR-POLICY.pdf')).size;
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  } catch {
    return 'PDF';
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __CSR_POLICY_SIZE_LABEL__: JSON.stringify(formatCsrPolicySize()),
  },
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
