import { useCallback, useEffect, useState } from 'react';
import type { FaixaDeMercado } from '../../dominio/mercado';
import { deOutraSessao } from '../oraculo/naContaDaTela';
import { usePortaMercado } from './MercadoProvider';

export type EstadoDaFaixa =
  | { carga: 'sem-cargo' }
  | { carga: 'carregando' }
  | { carga: 'falha' }
  | { carga: 'pronta'; faixa: FaixaDeMercado };

/** A faixa do cargo no estado; troca de cargo ou estado cancela o pedido anterior. */
export function useFaixaDeMercado(familia: string | null, uf: string) {
  const porta = usePortaMercado();
  const [estado, setEstado] = useState<EstadoDaFaixa>({ carga: familia ? 'carregando' : 'sem-cargo' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    if (!familia) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reflete a escolha vazia, sem pedido
      setEstado({ carga: 'sem-cargo' });
      return;
    }
    const controle = new AbortController();
    setEstado({ carga: 'carregando' });
    porta.obterFaixa(familia, uf, controle.signal).then(
      (faixa) => setEstado({ carga: 'pronta', faixa }),
      (erro: unknown) => {
        if (!controle.signal.aborted && !deOutraSessao(erro)) setEstado({ carga: 'falha' });
      },
    );
    return () => controle.abort();
  }, [porta, familia, uf, tentativa]);

  const tentarDeNovo = useCallback(() => setTentativa((n) => n + 1), []);
  return { estado, tentarDeNovo };
}
