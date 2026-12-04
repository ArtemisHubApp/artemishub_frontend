import { UFS } from './perfil';

/** Uma ocupação da CBO; a faixa é da família (os 4 primeiros dígitos). */
export interface Ocupacao {
  cbo: string;
  nome: string;
  familia: string;
  nomeDaFamilia: string;
}

/** Percentis da remuneração média mensal, em reais nominais. */
export interface Percentis {
  p25: number;
  p50: number;
  p75: number;
}

export interface Recorte extends Percentis {
  vinculos: number;
}

/** A faixa de um cargo num estado; recorte com menos de 30 vínculos fica nulo. */
export interface FaixaDeMercado {
  familia: string;
  nomeDaFamilia: string | null;
  ufPedida: string;
  /** `BR` quando a UF tem poucos vínculos; nulo sem dados nem no Brasil. */
  ufUsada: string | null;
  fonte: string;
  todos: Recorte | null;
  mulheres: Recorte | null;
  homens: Recorte | null;
}

const MAXIMO_DE_DIGITOS = 7;

/** O valor que ela digitou, só pelos dígitos; vazio ou zero vira nulo. */
export function lerReais(texto: string): number | null {
  const digitos = texto.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAXIMO_DE_DIGITOS);
  return digitos ? Number(digitos) : null;
}

export function formatarReais(valor: number): string {
  return `R$ ${Math.round(valor).toLocaleString('pt-BR')}`;
}

/** Máscara do campo de salário: o que ela digita aparece em reais. */
export function mascararReais(texto: string): string {
  const valor = lerReais(texto);
  return valor === null ? '' : formatarReais(valor);
}

export interface Posicoes extends Percentis {
  /** Nulo sem salário; 0 ou 100 quando ele passa dos limites da escala. */
  salario: number | null;
}

/**
 * Posição em % na largura do gráfico. A escala se estende até o salário, para a flecha mostrar a
 * distância real até a faixa, mas não além de 30% do P25 nem de 2,5 vezes o P75.
 */
export function escala(faixa: Percentis, salario: number | null): Posicoes {
  const amplitude = faixa.p75 - faixa.p25;
  const folgaDaFaixa = amplitude * 0.4;
  const folgaDoSalario = amplitude * 0.2;
  const inicio =
    salario === null
      ? faixa.p25 - folgaDaFaixa
      : Math.max(faixa.p25 * 0.3, Math.min(faixa.p25 - folgaDaFaixa, salario - folgaDoSalario));
  const fim =
    salario === null
      ? faixa.p75 + folgaDaFaixa
      : Math.max(faixa.p75 + folgaDaFaixa, Math.min(salario + folgaDoSalario, faixa.p75 * 2.5));
  const em = (valor: number) => Math.max(0, Math.min(100, ((valor - inicio) / (fim - inicio)) * 100));
  return { p25: em(faixa.p25), p50: em(faixa.p50), p75: em(faixa.p75), salario: salario === null ? null : em(salario) };
}

export type Ancora = 'inicio' | 'meio' | 'fim';

/** Perto das pontas, a etiqueta "Você · R$ X" se alinha para dentro do gráfico. */
export function ancoraDaEtiqueta(posicao: number): Ancora {
  if (posicao < 12) return 'inicio';
  if (posicao > 88) return 'fim';
  return 'meio';
}

const DISTANCIA_MINIMA_ENTRE_ROTULOS = 14;

/** Com a faixa espremida, o rótulo da mediana sai do gráfico (o valor continua na frase). */
export function rotulosQueCabem(posicoes: Percentis): Record<keyof Percentis, boolean> {
  const cabe =
    posicoes.p50 - posicoes.p25 >= DISTANCIA_MINIMA_ENTRE_ROTULOS &&
    posicoes.p75 - posicoes.p50 >= DISTANCIA_MINIMA_ENTRE_ROTULOS;
  return { p25: true, p50: cabe, p75: true };
}

export interface Veredito {
  /** O trecho com fundo: "48% abaixo" ou "na mediana". */
  destaque: string;
  resto: string;
}

const TOLERANCIA_DA_MEDIANA = 3;

/** "Você está {destaque}{resto}": a distância até a mediana e o que fazer com ela. */
export function veredito(faixa: Percentis, salario: number): Veredito {
  const diferenca = Math.round((salario / faixa.p50 - 1) * 100);
  if (Math.abs(diferenca) < TOLERANCIA_DA_MEDIANA) return { destaque: 'na mediana', resto: ' deste recorte.' };
  const destaque = `${Math.abs(diferenca)}% ${diferenca < 0 ? 'abaixo' : 'acima'}`;
  return { destaque, resto: ` da mediana. ${proximoPasso(faixa, salario, diferenca)}` };
}

function proximoPasso(faixa: Percentis, salario: number, diferenca: number): string {
  if (salario < faixa.p25) return 'Há espaço para pedir um ajuste, e esses dados sustentam o pedido.';
  if (diferenca < 0) return 'A mediana é uma boa meta para a próxima conversa.';
  if (salario > faixa.p75) return 'Seu salário está entre os mais altos deste recorte.';
  return 'Você está na metade de cima da faixa.';
}

const COM_A = new Set(['BA', 'PB']);
const SEM_ARTIGO = new Set(['AL', 'GO', 'MG', 'MT', 'MS', 'PE', 'RO', 'RR', 'SC', 'SP', 'SE']);

function nomeDaUf(uf: string): string {
  return UFS.find((opcao) => opcao.codigo === uf)?.rotulo ?? uf;
}

function artigo(uf: string): 'a' | 'o' | null {
  if (COM_A.has(uf)) return 'a';
  return SEM_ARTIGO.has(uf) ? null : 'o';
}

/** "a Bahia", "São Paulo", "o Rio de Janeiro". */
export function comArtigo(uf: string): string {
  const deUf = artigo(uf);
  return deUf ? `${deUf} ${nomeDaUf(uf)}` : nomeDaUf(uf);
}

/** "na Bahia", "em São Paulo", "no Rio de Janeiro", "no Brasil". */
export function comPreposicao(uf: string): string {
  if (uf === 'BR') return 'no Brasil';
  const deUf = artigo(uf);
  return deUf ? `n${deUf} ${nomeDaUf(uf)}` : `em ${nomeDaUf(uf)}`;
}

/** Quanto a mediana das mulheres fica abaixo da dos homens, em % da dos homens. */
export function diferencaEntreMulheresEHomens(mulheres: Percentis, homens: Percentis): number {
  return Math.round((1 - mulheres.p50 / homens.p50) * 100);
}

/** O estado da faixa quando o perfil não tem um (ou é de fora do Brasil). */
export const UF_PADRAO = 'SP';

const TAMANHO_DO_CARGO_NA_URL = 100;

/**
 * Cargo e estado que o card de uma vaga manda pela URL (`?cbo=212405&uf=BA&cargo=...`). A faixa é da família da
 * CBO; o nome mostrado é o cargo da vaga. CBO inválida: nada; estado inválido: só o cargo.
 */
export function cargoDaUrl(params: URLSearchParams): { ocupacao: Ocupacao; uf: string | null } | null {
  const cbo = params.get('cbo') ?? '';
  if (!/^\d{6}$/.test(cbo)) return null;
  const uf = params.get('uf') ?? '';
  return {
    ocupacao: {
      cbo,
      familia: cbo.slice(0, 4),
      nome: (params.get('cargo') ?? '').trim().slice(0, TAMANHO_DO_CARGO_NA_URL),
      nomeDaFamilia: '',
    },
    uf: UFS.some((opcao) => opcao.codigo === uf && uf !== 'EX') ? uf : null,
  };
}

/** O endereço da tela de Salários com o cargo e o estado de uma vaga. */
export function urlDaFaixaDoCargo(cbo: string, uf: string, cargo: string): string {
  return `/mercado?${new URLSearchParams({ cbo, uf, cargo }).toString()}`;
}
