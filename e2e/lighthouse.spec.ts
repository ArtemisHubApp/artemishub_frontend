import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { medirAcessibilidade, NOTA_MINIMA } from './lighthouse';
import { TELAS } from './telas';

const PASTA = join(import.meta.dirname, 'relatorios', 'lighthouse');

for (const tela of TELAS) {
  test(`${tela.nome}: Lighthouse de acessibilidade ≥ ${NOTA_MINIMA}`, async ({ baseURL }, testInfo) => {
    test.skip(testInfo.project.name.startsWith('safari'), 'O Lighthouse só roda em Chromium.');
    const tamanho = testInfo.project.name === 'celular' ? 'celular' : 'desktop';
    const medicao = await medirAcessibilidade(tela, tamanho, baseURL ?? '', testInfo.parallelIndex);
    mkdirSync(PASTA, { recursive: true });
    const arquivo = join(PASTA, `${tela.nome.replace(/[^\p{L}\p{N}]+/gu, '-')}-${tamanho}.html`);
    writeFileSync(arquivo, medicao.html);
    testInfo.annotations.push({ type: 'nota', description: String(medicao.nota) });
    expect(medicao.nota, `nota ${medicao.nota}; auditorias reprovadas: ${medicao.reprovadas.join(', ') || 'nenhuma'}`).toBeGreaterThanOrEqual(NOTA_MINIMA);
  });
}
