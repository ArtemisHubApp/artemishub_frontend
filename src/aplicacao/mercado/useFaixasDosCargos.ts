import { useEffect, useRef, useState } from 'react';
import type { Recorte } from '../../dominio/mercado';
import { usePortaMercado } from './MercadoProvider';

export type FaixaDoCargo = { carga: 'falha' } | { carga: 'pronta'; recorte: Recorte | null; ufUsada: string | null };

export interface PedidoDeFaixa {
  familia: string;
  uf: string;
}

export const chaveDaFaixa = ({ familia, uf }: PedidoDeFaixa) => `${familia}:${uf}`;

/**
 * As faixas da RAIS de vários cargos de uma vez (os cards de vagas): um pedido por família e estado, mesmo que
 * várias vagas sejam do mesmo cargo. O que já chegou fica guardado enquanto a tela está aberta; um cargo que
 * ainda não chegou fica de fora do mapa (está carregando). Os pedidos só são cancelados quando a tela sai.
 */
export function useFaixasDosCargos(pedidos: readonly PedidoDeFaixa[]): ReadonlyMap<string, FaixaDoCargo> {
  const porta = usePortaMercado();
  const [faixas, setFaixas] = useState<ReadonlyMap<string, FaixaDoCargo>>(new Map());
  const pedidas = useRef(new Set<string>());
  const controle = useRef<AbortController | null>(null);
  const chaves = [...new Set(pedidos.map(chaveDaFaixa))].sort().join(',');

  useEffect(() => {
    const atual = new AbortController();
    const jaPedidas = pedidas.current;
    controle.current = atual;
    return () => {
      atual.abort();
      // O que foi cancelado volta a faltar, para ser pedido de novo se a tela voltar.
      jaPedidas.clear();
    };
  }, [porta]);

  useEffect(() => {
    const sinal = controle.current?.signal;
    if (!sinal) return;
    const novas = chaves.split(',').filter((chave) => chave && !pedidas.current.has(chave));
    novas.forEach((chave) => {
      pedidas.current.add(chave);
      const [familia = '', uf = ''] = chave.split(':');
      porta.obterFaixa(familia, uf, sinal).then(
        (faixa) => {
          if (!sinal.aborted)
            setFaixas((antes) =>
              new Map(antes).set(chave, { carga: 'pronta', recorte: faixa.todos, ufUsada: faixa.ufUsada }),
            );
        },
        () => {
          if (!sinal.aborted) setFaixas((antes) => new Map(antes).set(chave, { carga: 'falha' }));
        },
      );
    });
  }, [porta, chaves]);

  return faixas;
}
