import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

export const TAGS_DO_AXE = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Violação aceita por enquanto: regra, tela (caminho), tema (sem tema, os dois) e o motivo, com a issue que a resolve. */
export interface ExcecaoDoAxe {
  regra: string;
  caminho: string;
  tema?: 'claro' | 'escuro';
  motivo: string;
}
export const EXCECOES_DO_AXE: ExcecaoDoAxe[] = [];

export interface ResultadoDoAxe {
  graves: string[];
  leves: string[];
}

const descrever = (violacao: { id: string; help: string; nodes: { target: unknown }[] }) =>
  `${violacao.id}: ${violacao.help} (${violacao.nodes.length} nó(s), ex.: ${JSON.stringify(violacao.nodes[0]?.target)})`;

/** `critical` e `serious` reprovam; `moderate` e `minor` só aparecem no relatório. */
export async function auditar(page: Page, caminho: string, tema: 'claro' | 'escuro' = 'claro'): Promise<ResultadoDoAxe> {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS_DO_AXE).analyze();
  const aceitas = new Set(
    EXCECOES_DO_AXE.filter((excecao) => excecao.caminho === caminho && (excecao.tema ?? tema) === tema).map(
      (excecao) => excecao.regra,
    ),
  );
  const pendentes = violations.filter((violacao) => !aceitas.has(violacao.id));
  const graves = (impacto?: string | null) => impacto === 'critical' || impacto === 'serious';
  return {
    graves: pendentes.filter((violacao) => graves(violacao.impact)).map(descrever),
    leves: pendentes.filter((violacao) => !graves(violacao.impact)).map(descrever),
  };
}
