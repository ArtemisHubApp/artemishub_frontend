/** Estado das etapas do roadmap do Início (RF-16). Os códigos são os que o backend aceita em `/v1/plano`. */
import type { Alvo } from './perfil';

export type EstadoDaEtapa = 'nao_iniciada' | 'em_andamento' | 'concluida';

export type CodigoDeEtapa =
  | 'faixa'
  | 'argumentos'
  | 'treino'
  | 'curriculo'
  | 'bolsas'
  | 'candidatura'
  | 'destino'
  | 'caminhos'
  | 'primeiro_passo';

export interface EtapaGuardada {
  alvo: Alvo;
  etapa: CodigoDeEtapa;
  estado: EstadoDaEtapa;
}

export const ETAPAS: Record<Alvo, readonly CodigoDeEtapa[]> = {
  valor: ['faixa', 'argumentos', 'treino'],
  oportunidade: ['curriculo', 'bolsas', 'candidatura'],
  proximo_passo: ['destino', 'caminhos', 'primeiro_passo'],
};

/** Os estados das três etapas do alvo, na ordem; etapa sem registro vale `nao_iniciada`. */
export function estadosDoAlvo(alvo: Alvo, guardadas: readonly EtapaGuardada[]): EstadoDaEtapa[] {
  return ETAPAS[alvo].map(
    (etapa) => guardadas.find((g) => g.alvo === alvo && g.etapa === etapa)?.estado ?? 'nao_iniciada',
  );
}

/** A primeira etapa não concluída, ou `null` com todas feitas. */
export function etapaAtual(estados: readonly EstadoDaEtapa[]): number | null {
  const indice = estados.findIndex((estado) => estado !== 'concluida');
  return indice === -1 ? null : indice;
}

export function contagem(estados: readonly EstadoDaEtapa[]): string {
  const feitas = estados.filter((estado) => estado === 'concluida').length;
  return feitas === estados.length ? 'Tudo feito' : `${feitas} de ${estados.length} etapas feitas`;
}

/** Abrir a ação marca como em andamento só o que ainda não começou. */
export function aoAbrir(estado: EstadoDaEtapa): EstadoDaEtapa {
  return estado === 'nao_iniciada' ? 'em_andamento' : estado;
}

/** "Concluí" e "Desfazer": desfazer volta para em andamento, não para não iniciada. */
export function aoAlternar(estado: EstadoDaEtapa): EstadoDaEtapa {
  return estado === 'concluida' ? 'em_andamento' : 'concluida';
}
