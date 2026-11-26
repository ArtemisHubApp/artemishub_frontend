import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const API_PADRAO = 'http://127.0.0.1:8000';

export default defineConfig(({ mode }) => {
  const { ARTEMIS_API_URL } = loadEnv(mode, process.cwd(), 'ARTEMIS_API_URL');
  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: { '/v1': { target: ARTEMIS_API_URL || API_PADRAO } },
    },
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: 'tela',
            environment: 'jsdom',
            css: { include: [/src\/ui\/.*\.css/] },
            setupFiles: ['src/testes/preparar.ts'],
            include: ['src/**/*.test.{ts,tsx}'],
          },
        },
        { extends: true, test: { name: 'projeto', environment: 'node', include: ['testes/**/*.test.ts'] } },
      ],
    },
  };
});
