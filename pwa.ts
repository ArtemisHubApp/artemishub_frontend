import { VitePWA } from 'vite-plugin-pwa';
import { PREFIXO_DA_API } from './src/adaptadores/api/prefixo.ts';

/** Token `fundo` do claro (src/ui/estilo.css): o manifesto não varia com o tema, então o app instalado abre claro. testes/build.test.ts confere. */
const FUNDO = '#f5f2e9';

/** Tudo o que é da API, com ou sem consulta ("/apis" é do app). */
const DA_API = new RegExp(`^${PREFIXO_DA_API}([/?]|$)`);

/**
 * App instalável. O service worker guarda só o shell e os arquivos estáticos: nada de cache em tempo de
 * execução e nada de `/api`, que traz dado pessoal (LGPD, ADR-012). Desligado no `npm run dev`.
 */
export const pwa = VitePWA({
  // O registro é feito por src/adaptadores/atualizacaoPwa.ts, que nunca recarrega sozinho.
  injectRegister: false,
  registerType: 'prompt',
  // Os ícones já entram pelo globPatterns.
  includeManifestIcons: false,
  manifest: {
    id: '/',
    name: 'Artemis Hub',
    short_name: 'Artemis',
    description: 'Apoio de carreira para mulheres em STEM.',
    lang: 'pt-BR',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: FUNDO,
    background_color: FUNDO,
    icons: [
      { src: 'icones/icone-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icones/icone-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'icones/icone-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    // Só woff2: todo navegador com service worker o lê.
    globPatterns: ['**/*.{html,js,css,png,woff2}'],
    navigateFallback: 'index.html',
    navigateFallbackDenylist: [DA_API],
    cleanupOutdatedCaches: true,
  },
});
