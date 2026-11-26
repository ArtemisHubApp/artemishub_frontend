import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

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

afterAll(() => rmSync(saida, { recursive: true, force: true }));

describe('build de produção', () => {
  it('o catálogo não entra no build de produção', { timeout: 120_000 }, () => {
    construirParaProducao();
    const conteudo = conteudoDoBuild();
    expect(conteudo).toContain('Pular para o conte');
    expect(conteudo).not.toContain('Design system Artemis');
  });

  it('o ícone da aba é o do site, pequeno', () => {
    const html = readFileSync(join(saida, 'index.html'), 'utf8');
    expect(html).toContain('<link rel="icon" type="image/png" href="/marca/favicon.png" />');
    expect(statSync(join(saida, 'marca/favicon.png')).size).toBeLessThan(60_000);
  });
});
