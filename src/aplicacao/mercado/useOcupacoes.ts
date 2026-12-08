import { useEffect, useState } from 'react';
import type { Ocupacao } from '../../dominio/mercado';
import { usePortaMercado } from './MercadoProvider';

const ESPERA_AO_DIGITAR_MS = 300;
const MINIMO_DE_LETRAS = 2;

/** O que a busca sabe agora: nada a buscar, esperando a resposta, achou, não achou ou falhou. */
export type SituacaoDaBusca = 'ociosa' | 'buscando' | 'achou' | 'nada' | 'falhou';

interface Resposta {
  termo: string;
  ocupacoes: Ocupacao[];
  falhou: boolean;
}

/** Sugestões da CBO para o que ela digitou. Vazio enquanto o termo for curto; `situacao` diz se a busca falhou. */
export function useOcupacoes(termo: string | null) {
  const porta = usePortaMercado();
  const [resposta, setResposta] = useState<Resposta | null>(null);
  const limpo = termo?.trim() ?? '';
  const curto = limpo.length < MINIMO_DE_LETRAS;

  useEffect(() => {
    if (curto) return;
    const controle = new AbortController();
    const espera = setTimeout(() => {
      porta.buscarOcupacoes(limpo, controle.signal).then(
        (ocupacoes) => setResposta({ termo: limpo, ocupacoes, falhou: false }),
        () => {
          if (!controle.signal.aborted) setResposta({ termo: limpo, ocupacoes: [], falhou: true });
        },
      );
    }, ESPERA_AO_DIGITAR_MS);
    return () => {
      clearTimeout(espera);
      controle.abort();
    };
  }, [porta, limpo, curto]);

  let situacao: SituacaoDaBusca = 'ociosa';
  if (!curto) {
    if (resposta?.termo !== limpo) situacao = 'buscando';
    else if (resposta.falhou) situacao = 'falhou';
    else situacao = resposta.ocupacoes.length > 0 ? 'achou' : 'nada';
  }
  return { ocupacoes: curto ? [] : (resposta?.ocupacoes ?? []), situacao };
}
