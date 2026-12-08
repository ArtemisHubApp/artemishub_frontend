import { chromium } from '@playwright/test';
import { snapshot } from 'lighthouse';
import puppeteer from 'puppeteer-core';
import { instalarApi } from './api';
import { TAMANHOS } from './playwright.config';
import type { Tela } from './telas';

export const NOTA_MINIMA = 90;
const PORTA_BASE = 9300;

export interface MedicaoDeAcessibilidade {
  /** 0 a 100. */
  nota: number;
  /** Relatório completo, em HTML. */
  html: string;
  reprovadas: string[];
}

/**
 * Abre a tela num Chromium com a porta de depuração aberta, com a API simulada, e mede a acessibilidade
 * da página já carregada (modo `snapshot` do Lighthouse: não recarrega, então a simulação continua valendo).
 */
export async function medirAcessibilidade(
  tela: Tela,
  tamanho: keyof typeof TAMANHOS,
  baseURL: string,
  indiceDoTrabalhador: number,
): Promise<MedicaoDeAcessibilidade> {
  const porta = PORTA_BASE + indiceDoTrabalhador;
  const navegador = await chromium.launch({ args: [`--remote-debugging-port=${porta}`] });
  try {
    const contexto = await navegador.newContext({
      baseURL,
      viewport: TAMANHOS[tamanho],
      isMobile: tamanho === 'celular',
      hasTouch: tamanho === 'celular',
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
      locale: 'pt-BR',
    });
    const pagina = await contexto.newPage();
    await instalarApi(pagina, tela.persona);
    await pagina.goto(tela.caminho);
    await pagina.getByRole('heading', { level: 1, name: tela.titulo }).first().waitFor();

    let conexao;
    try {
      conexao = await puppeteer.connect({ browserURL: `http://127.0.0.1:${porta}`, defaultViewport: null });
    } catch (erro) {
      throw new Error(`O Lighthouse não alcançou o Chromium do Playwright na porta ${porta}.`, { cause: erro });
    }
    try {
      const alvo = (await conexao.pages()).find((candidata) => candidata.url() === pagina.url());
      if (!alvo) throw new Error(`Página ${pagina.url()} não encontrada pelo Lighthouse`);
      const resultado = await snapshot(alvo, { config: { extends: 'lighthouse:default', settings: { onlyCategories: ['accessibility'], output: 'html' } } });
      if (!resultado) throw new Error('O Lighthouse não devolveu resultado');
      const { lhr, report } = resultado;
      const nota = Math.round((lhr.categories.accessibility?.score ?? 0) * 100);
      const reprovadas = Object.values(lhr.audits)
        .filter((auditoria) => auditoria.score === 0)
        .map((auditoria) => auditoria.id);
      return { nota, html: Array.isArray(report) ? (report[0] ?? '') : report, reprovadas };
    } finally {
      await conexao.disconnect();
    }
  } finally {
    await navegador.close();
  }
}
