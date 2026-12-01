import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import { pwa } from './pwa.ts';
import { PREFIXO_DA_API } from './src/adaptadores/api/prefixo.ts';

const API_PADRAO = 'http://127.0.0.1:8000';

export default defineConfig(({ mode }) => {
  const { ARTEMIS_API_URL } = loadEnv(mode, process.cwd(), 'ARTEMIS_API_URL');
  return {
    plugins: [react(), tailwindcss(), pwa],
    // O `vite preview` usa o mesmo proxy.
    server: {
      proxy: {
        // Expressão ancorada: só o que está dentro do prefixo ("/apis" é do app).
        [`^${PREFIXO_DA_API}/`]: {
          target: ARTEMIS_API_URL || API_PADRAO,
          rewrite: (caminho) => caminho.slice(PREFIXO_DA_API.length),
        },
      },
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
