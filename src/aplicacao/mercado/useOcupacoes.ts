import { useEffect, useState } from 'react';
import type { Ocupacao } from '../../dominio/mercado';
import { usePortaMercado } from './MercadoProvider';

const ESPERA_AO_DIGITAR_MS = 300;
const MINIMO_DE_LETRAS = 2;

/** Sugestões da CBO para o que ela digitou; vazio enquanto o termo for curto ou a busca falhar. */
export function useOcupacoes(termo: string | null) {
  const porta = usePortaMercado();
  const [ocupacoes, setOcupacoes] = useState<Ocupacao[]>([]);
  const limpo = termo?.trim() ?? '';

  useEffect(() => {
    if (limpo.length < MINIMO_DE_LETRAS) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- termo curto: sem sugestão
      setOcupacoes([]);
      return;
    }
    const controle = new AbortController();
    const espera = setTimeout(() => {
      porta.buscarOcupacoes(limpo, controle.signal).then(setOcupacoes, () => {
        if (!controle.signal.aborted) setOcupacoes([]);
      });
    }, ESPERA_AO_DIGITAR_MS);
    return () => {
      clearTimeout(espera);
      controle.abort();
    };
  }, [porta, limpo]);

  return ocupacoes;
}
