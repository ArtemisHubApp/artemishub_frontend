/**
 * O tema do app. A preferência fica no aparelho (não é dado pessoal); o tema é o que está na tela.
 * public/tema.js repete lerPreferencia e resolverTema para aplicar o tema antes da primeira pintura;
 * src/dominio/temaJs.test.ts confere que as duas cópias dizem o mesmo.
 */
export type Preferencia = 'automatico' | 'claro' | 'escuro';
export type Tema = 'claro' | 'escuro';

/** Na ordem do grupo Aparência, em Minha conta. */
export const PREFERENCIAS: readonly Preferencia[] = ['automatico', 'claro', 'escuro'];

export const CHAVE_DO_TEMA = 'artemis:tema';

/** `theme-color` do navegador e do app instalado: o token `fundo` de cada tema. */
export const COR_DA_BARRA: Readonly<Record<Tema, string>> = { claro: '#f5f2e9', escuro: '#121214' };

export function lerPreferencia(guardado: string | null): Preferencia {
  return PREFERENCIAS.find((preferencia) => preferencia === guardado) ?? 'automatico';
}

export function resolverTema(preferencia: Preferencia, sistemaEscuro: boolean): Tema {
  if (preferencia === 'automatico') return sistemaEscuro ? 'escuro' : 'claro';
  return preferencia;
}

/** O atalho do topo troca direto entre Claro e Escuro. */
export function alternar(tema: Tema): Preferencia {
  return tema === 'claro' ? 'escuro' : 'claro';
}
