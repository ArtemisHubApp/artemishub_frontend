import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const raiz = resolve(import.meta.dirname, '..');
const saida = mkdtempSync(join(tmpdir(), 'artemis-build-'));

/** Roda o `vite build` de verdade: dentro do Vitest o NODE_ENV é "test" e o build não seria o de produção. */
function construirParaProducao(): void {
  const vite = resolve(raiz, 'node_modules/vite/bin/vite.js');
  execFileSync(process.execPath, [vite, 'build', '--outDir', saida, '--emptyOutDir', '--logLevel', 'error'], {
    cwd: raiz,
    env: { ...process.env, NODE_ENV: 'production' },
  });
}

function conteudoDoBuild(): string {
  return readdirSync(saida, { recursive: true, encoding: 'utf8' })
    .filter((arquivo) => /\.(js|css|html)$/.test(arquivo))
    .map((arquivo) => readFileSync(join(saida, arquivo), 'utf8'))
    .join('\n');
}

const ler = (arquivo: string) => readFileSync(join(saida, arquivo), 'utf8');

beforeAll(construirParaProducao, 120_000);
afterAll(() => rmSync(saida, { recursive: true, force: true }));

describe('build de produção', () => {
  it('o catálogo não entra no build de produção', () => {
    const conteudo = conteudoDoBuild();
    expect(conteudo).toContain('Pular para o conte');
    expect(conteudo).not.toContain('Design system Artemis');
  });

  it('o ícone da aba é o do site, pequeno', () => {
    const html = readFileSync(join(saida, 'index.html'), 'utf8');
    expect(html).toContain('<link rel="icon" type="image/png" href="/marca/favicon.png" />');
    expect(statSync(join(saida, 'marca/favicon.png')).size).toBeLessThan(60_000);
    expect(statSync(join(saida, 'marca/favicon-escuro.png')).size).toBeLessThan(60_000);
  });

  it('o tema entra antes da primeira pintura: /tema.js bloqueante, antes de toda folha de estilo', () => {
    const html = ler('index.html');
    const script = html.indexOf('<script src="/tema.js"></script>');
    expect(script).toBeGreaterThan(-1);
    const folhas = [...html.matchAll(/<link rel="stylesheet"|<style/g)].map((achado) => achado.index);
    expect(folhas.length).toBeGreaterThan(0);
    for (const folha of folhas) expect(script).toBeLessThan(folha);
    expect(statSync(join(saida, 'tema.js')).size).toBeLessThan(2_000);
  });
});

const ORIGEM = 'https://artemis.example.com';

/**
 * Roda o service worker gerado, como o navegador rodaria, e conta o que ele faz com cada pedido: se
 * responde no lugar da rede (`intercepta`) e o que guarda ao instalar (`precache`).
 */
async function carregarServiceWorker() {
  const ouvintes = new Map<string, ((evento: unknown) => void)[]>();
  const guardados: string[] = [];
  const cache = {
    keys: async () => [],
    match: async () => undefined,
    put: async (pedido: Request | string) => void guardados.push(typeof pedido === 'string' ? pedido : pedido.url),
    delete: async () => true,
  };
  const escopo: Record<string, unknown> = {
    URL,
    Request,
    Response,
    Headers,
    // O Workbox pergunta se o evento é um FetchEvent.
    FetchEvent: Event,
    console,
    setTimeout,
    clearTimeout,
    location: new URL(`${ORIGEM}/sw.js`),
    registration: { scope: `${ORIGEM}/` },
    caches: { open: async () => cache, match: async () => undefined, keys: async () => [], delete: async () => true },
    fetch: async () => new Response('da rede'),
    skipWaiting: () => {},
    addEventListener: (tipo: string, ouvinte: (evento: unknown) => void) =>
      ouvintes.set(tipo, [...(ouvintes.get(tipo) ?? []), ouvinte]),
    importScripts: (url: string) => runInNewContext(ler(new URL(url).pathname.slice(1)), escopo),
  };
  escopo.self = escopo;
  runInNewContext(ler('sw.js'), escopo);
  // O módulo do Workbox é carregado por promessas.
  await new Promise((pronto) => setTimeout(pronto, 50));

  const disparar = (tipo: string, evento: object) => ouvintes.get(tipo)?.forEach((ouvinte) => ouvinte(evento));
  const instalacao: Promise<unknown>[] = [];
  disparar('install', { type: 'install', waitUntil: (promessa: Promise<unknown>) => instalacao.push(promessa) });
  await Promise.all(instalacao);

  return {
    precache: guardados.map((url) => new URL(url, ORIGEM).pathname),
    intercepta(caminho: string, modo: 'navigate' | 'cors' = 'cors'): boolean {
      let respondeu = false;
      const url = new URL(caminho, ORIGEM).href;
      disparar('fetch', {
        request: { url, method: 'GET', mode: modo, destination: '', headers: new Headers() },
        respondWith: (resposta: Promise<unknown>) => {
          respondeu = true;
          resposta.catch(() => {});
        },
        waitUntil: () => {},
      });
      return respondeu;
    },
  };
}

describe('service worker', () => {
  let sw: Awaited<ReturnType<typeof carregarServiceWorker>>;
  beforeAll(async () => {
    sw = await carregarServiceWorker();
  });

  it.each(['/api', '/api/', '/api?x=1', '/api/v1/conta', '/api/v1/conversas?pagina=2', '/api/v1/foto.png'])(
    'não toca em %s, nem como navegação: dado pessoal só vem da rede',
    (caminho) => {
      expect(sw.intercepta(caminho)).toBe(false);
      expect(sw.intercepta(caminho, 'navigate')).toBe(false);
    },
  );

  it('não guarda nada em tempo de execução: o que não é do shell vai para a rede', () => {
    expect(sw.intercepta('/qualquer.json')).toBe(false);
    expect(sw.intercepta('https://outro.example.com/index.html')).toBe(false);
  });

  it.each(['/', '/alvos', '/oraculo', '/apis'])('%s abre sem rede, pelo shell', (caminho) => {
    expect(sw.intercepta(caminho, 'navigate')).toBe(true);
  });

  it('guarda só o shell e os arquivos estáticos', () => {
    expect(sw.precache).toEqual(
      expect.arrayContaining(['/index.html', '/tema.js', '/marca/emblema.png', '/marca/favicon-escuro.png', '/manifest.webmanifest']),
    );
    expect(sw.precache.some((caminho) => /^\/assets\/.+\.js$/.test(caminho))).toBe(true);
    expect(sw.precache.some((caminho) => /^\/assets\/.+\.woff2$/.test(caminho))).toBe(true);
    for (const caminho of sw.precache) {
      expect(caminho).toMatch(/^\/(index\.html|manifest\.webmanifest|tema\.js|(assets|marca|icones)\/[\w.-]+\.(js|css|woff2|png))$/);
    }
  });
});

interface Icone {
  src: string;
  sizes: string;
  purpose?: string;
}

/** Largura e altura ficam nos bytes 16 a 23 do PNG. */
function medidas(arquivo: string): string {
  const png = readFileSync(join(saida, arquivo));
  return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
}

describe('instalação', () => {
  const manifesto = () => JSON.parse(ler('manifest.webmanifest')) as Record<string, unknown> & { icons: Icone[] };
  const estilo = () => readFileSync(resolve(raiz, 'src/ui/estilo.css'), 'utf8');
  const token = (nome: string) => estilo().match(new RegExp(`--color-${nome}: (#\\w+);`))?.[1];
  const tokenEscuro = (nome: string) =>
    estilo()
      .slice(estilo().indexOf("[data-tema='escuro'] {"))
      .match(new RegExp(`--color-${nome}: (#\\w+);`))?.[1];

  it('a cor da barra de cada tema (dominio/tema.ts e tema.js) é o token fundo do tema', () => {
    const dominio = readFileSync(resolve(raiz, 'src/dominio/tema.ts'), 'utf8');
    const temaJs = readFileSync(resolve(raiz, 'public/tema.js'), 'utf8');
    for (const codigo of [dominio, temaJs]) {
      expect(codigo).toContain(`'${token('fundo')}'`);
      expect(codigo).toContain(`'${tokenEscuro('fundo')}'`);
    }
  });

  it('o manifest tem o nome, o idioma, a janela própria e as cores dos tokens', () => {
    expect(manifesto()).toMatchObject({
      name: 'Artemis Hub',
      short_name: 'Artemis',
      lang: 'pt-BR',
      display: 'standalone',
      start_url: '/',
      theme_color: token('fundo'),
      background_color: token('fundo'),
    });
  });

  it('os ícones são de 192, 512 e maskable, no tamanho declarado e pequenos', () => {
    const icones = manifesto().icons;
    expect(icones.map(({ sizes, purpose }) => `${sizes} ${purpose ?? 'any'}`)).toEqual([
      '192x192 any',
      '512x512 any',
      '512x512 maskable',
    ]);
    for (const { src, sizes } of icones) {
      expect(medidas(src)).toBe(sizes);
      expect(statSync(join(saida, src)).size).toBeLessThan(60_000);
    }
  });

  it('a página liga o manifest e as marcas do iOS', () => {
    const html = ler('index.html');
    expect(html).toContain('rel="manifest" href="/manifest.webmanifest"');
    expect(html).toContain('<link rel="apple-touch-icon" href="/icones/apple-touch-icon.png" />');
    expect(html).toContain('<meta name="apple-mobile-web-app-capable" content="yes" />');
    expect(html).toContain('<meta name="apple-mobile-web-app-title" content="Artemis" />');
    expect(html).toContain('<meta name="apple-mobile-web-app-status-bar-style" content="default" />');
    expect(html).toContain(`<meta name="theme-color" content="${token('fundo')}" />`);
    expect(medidas('icones/apple-touch-icon.png')).toBe('180x180');
    expect(statSync(join(saida, 'icones/apple-touch-icon.png')).size).toBeLessThan(60_000);
  });
});
