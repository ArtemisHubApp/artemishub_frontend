import type { TipoDeOportunidade } from '../../dominio/oportunidades';

/**
 * A cor de cada tipo de oportunidade, no fundo do cartão do carrossel e na faixa do topo do cartão da grade. O nome
 * do tipo continua escrito: a cor só ajuda a reconhecer. Vagas não aparecem na Academia; ficam com o cinza do projeto.
 */
export const COR_DO_TIPO: Readonly<Record<TipoDeOportunidade, string>> = {
  curso: 'bg-tipo-curso',
  programa: 'bg-tipo-programa',
  projeto: 'bg-tipo-projeto',
  evento: 'bg-tipo-evento',
  vaga: 'bg-tipo-projeto',
};
