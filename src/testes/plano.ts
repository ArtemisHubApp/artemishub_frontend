import type { Alvo } from '../dominio/perfil';
import type { CodigoDeEtapa, EstadoDaEtapa } from '../dominio/plano';

export const VER_PLANO = 'GET /v1/plano';
export const gravarEtapa = (alvo: Alvo, etapa: CodigoDeEtapa) => `PUT /v1/plano/${alvo}/${etapa}`;

/** Uma etapa como a API devolve. */
export const etapaNaApi = (alvo: Alvo, etapa: CodigoDeEtapa, estado: EstadoDaEtapa) => ({
  alvo,
  etapa,
  estado,
  atualizado_em: '2026-12-04T12:00:00Z',
});

/** O plano como a API devolve: só as etapas com estado guardado. */
export const plano = (...etapas: ReturnType<typeof etapaNaApi>[]) => ({ etapas });
export const PLANO_VAZIO = plano();
