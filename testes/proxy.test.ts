import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer as criarServidorHttp, type IncomingHttpHeaders, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer, preview } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const raiz = resolve(import.meta.dirname, '..');
const configFile = resolve(raiz, 'vite.config.ts');
const pasta = mkdtempSync(join(tmpdir(), 'artemis-proxy-'));

const recebidos: { metodo?: string; url?: string; headers: IncomingHttpHeaders; corpo: string }[] = [];
/** Faz as vezes da API: anota o que chegou. */
const api = criarServidorHttp((pedido, resposta) => {
  const partes: Buffer[] = [];
  pedido.on('data', (parte: Buffer) => partes.push(parte));
  pedido.on('end', () => {
    const corpo = Buffer.concat(partes).toString('latin1');
    recebidos.push({ metodo: pedido.method, url: pedido.url, headers: pedido.headers, corpo });
    resposta.end('da api');
  });
});

const ouvir = (servidor: Server) =>
  new Promise<number>((pronto) => servidor.listen(0, '127.0.0.1', () => pronto((servidor.address() as AddressInfo).port)));
const fechar = (servidor: Server) => new Promise((pronto) => servidor.close(pronto));

/** Porta livre escolhida pelo sistema, para o teste nunca disputar a do `npm run dev`. */
async function portaLivre(): Promise<number> {
  const servidor = criarServidorHttp();
  const porta = await ouvir(servidor);
  await fechar(servidor);
  return porta;
}

const anterior = process.env.ARTEMIS_API_URL;

beforeAll(async () => {
  process.env.ARTEMIS_API_URL = `http://127.0.0.1:${await ouvir(api)}`;
  writeFileSync(join(pasta, 'index.html'), 'do app');
});

afterAll(async () => {
  if (anterior === undefined) delete process.env.ARTEMIS_API_URL;
  else process.env.ARTEMIS_API_URL = anterior;
  await fechar(api);
  rmSync(pasta, { recursive: true, force: true });
});

const base = { configFile, root: raiz, logLevel: 'silent' as const };
const endereco = async () => ({ host: '127.0.0.1', port: await portaLivre(), strictPort: true });

const SERVIDORES = [
  [
    'dev',
    async () => {
      const onde = await endereco();
      const servidor = await createServer({
        ...base,
        server: { ...onde, watch: null },
        optimizeDeps: { noDiscovery: true },
      });
      await servidor.listen();
      return { url: `http://127.0.0.1:${onde.port}`, encerrar: () => servidor.close() };
    },
  ],
  [
    'preview',
    async () => {
      const onde = await endereco();
      const servidor = await preview({ ...base, build: { outDir: pasta }, preview: onde });
      return { url: `http://127.0.0.1:${onde.port}`, encerrar: () => servidor.close() };
    },
  ],
] as const;

describe.each(SERVIDORES)('proxy do vite (%s)', (_, subir) => {
  let servidor: Awaited<ReturnType<typeof subir>>;

  beforeAll(async () => {
    servidor = await subir();
  }, 60_000);
  afterAll(() => servidor.encerrar());

  it('tira o /api e repassa cookie, Origin e o endereço aberto no navegador', async () => {
    recebidos.length = 0;
    const cabecalhos = { origin: servidor.url, cookie: 'artemis_sessao=teste' };
    const resposta = await fetch(`${servidor.url}/api/v1/conta?x=1`, { headers: cabecalhos });
    expect(await resposta.text()).toBe('da api');
    expect(recebidos).toHaveLength(1);
    expect(recebidos[0]?.url).toBe('/v1/conta?x=1');
    expect(recebidos[0]?.headers).toMatchObject({ ...cabecalhos, host: new URL(servidor.url).host });
  });

  it('repassa o multipart do currículo inteiro, com a fronteira e o Origin', async () => {
    recebidos.length = 0;
    const formulario = new FormData();
    // Bytes inventados, com mais de um bloco de rede.
    formulario.append('arquivo', new Blob([`%PDF-${'x'.repeat(2_000_000)}FIM`]), 'curriculo');
    const opcoes = { method: 'POST', body: formulario, headers: { origin: servidor.url } };
    await (await fetch(`${servidor.url}/api/v1/curriculo/leitura`, opcoes)).text();
    const [recebido] = recebidos;
    expect([recebido?.metodo, recebido?.url]).toEqual(['POST', '/v1/curriculo/leitura']);
    expect(recebido?.headers.origin).toBe(servidor.url);
    const fronteira = /^multipart\/form-data; boundary=(.+)$/.exec(recebido?.headers['content-type'] ?? '')?.[1];
    expect(fronteira).toBeTruthy();
    expect(recebido?.corpo).toContain('name="arquivo"; filename="curriculo"');
    expect(recebido?.corpo).toContain('xxxFIM');
    expect(recebido?.corpo.trimEnd().endsWith(`${fronteira}--`)).toBe(true);
  });

  it.each(['/v1/conta', '/apis', '/conta'])('%s não vai para a API', async (caminho) => {
    recebidos.length = 0;
    await (await fetch(`${servidor.url}${caminho}`, { headers: { accept: 'text/html' } })).text();
    expect(recebidos).toEqual([]);
  });
});
