import { defineConfig, devices } from '@playwright/test';

const PORTA = 4173;

export const TAMANHOS = {
  celular: { width: 390, height: 844 },
  desktop: { width: 1280, height: 800 },
} as const;

export default defineConfig({
  testDir: '.',
  outputDir: 'relatorios/resultados',
  reporter: [['list'], ['html', { outputFolder: 'relatorios/html', open: 'never' }]],
  fullyParallel: true,
  retries: 0,
  use: {
    baseURL: `http://127.0.0.1:${PORTA}`,
    // O service worker do PWA (só existe no build) passaria por cima da simulação de rede.
    serviceWorkers: 'block',
    locale: 'pt-BR',
    // O app respeita a preferência; sem animação a medição de contraste não pega cor em transição.
    reducedMotion: 'reduce',
  },
  webServer: {
    command: `npm run build && npx vite preview --host 127.0.0.1 --port ${PORTA} --strictPort`,
    url: `http://127.0.0.1:${PORTA}`,
    cwd: '..',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    { name: 'celular', use: { ...devices['Pixel 7'], viewport: TAMANHOS.celular } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: TAMANHOS.desktop } },
    // WebKit é o motor do Safari (não o Safari de verdade): roda o axe e o reflow; teclado e Lighthouse ficam só no Chromium.
    { name: 'safari-celular', use: { ...devices['iPhone 14'], viewport: TAMANHOS.celular } },
    { name: 'safari-desktop', use: { ...devices['Desktop Safari'], viewport: TAMANHOS.desktop } },
  ],
});
