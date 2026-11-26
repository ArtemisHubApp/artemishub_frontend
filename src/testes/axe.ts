import axe from 'axe-core';

/** Violações do axe; o contraste fica em contraste.test.ts, porque o jsdom não calcula cores. */
export async function violacoesDeAcessibilidade(elemento: Element): Promise<string[]> {
  const resultado = await axe.run(elemento, { rules: { 'color-contrast': { enabled: false } } });
  return resultado.violations.map((violacao) => `${violacao.id}: ${violacao.help}`);
}
