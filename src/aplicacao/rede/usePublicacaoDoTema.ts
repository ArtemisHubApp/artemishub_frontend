import { useEffect, useState } from 'react';
import type { Publicacao, Tema } from '../../dominio/rede';
import { usePortaRede } from './RedeProvider';

export type PublicacaoDoTema =
  { carga: 'carregando' } | { carga: 'publicacao'; publicacao: Publicacao } | { carga: 'convite' };

interface Resposta {
  tema: Tema;
  resultado: Publicacao | null;
}

/**
 * A publicação mais recente do tema, para o Início. Lista vazia e falha dão o mesmo `convite`: o bloco é um
 * complemento e nunca derruba a tela. Trocar de tema descarta a resposta do anterior.
 */
export function usePublicacaoDoTema(tema: Tema): PublicacaoDoTema {
  const porta = usePortaRede();
  const [resposta, setResposta] = useState<Resposta | null>(null);

  useEffect(() => {
    let vale = true;
    porta.listar({ tipo: 'tema', tema }).then(
      (pagina) => vale && setResposta({ tema, resultado: pagina.publicacoes[0] ?? null }),
      () => vale && setResposta({ tema, resultado: null }),
    );
    return () => {
      vale = false;
    };
  }, [porta, tema]);

  if (resposta?.tema !== tema) return { carga: 'carregando' };
  return resposta.resultado ? { carga: 'publicacao', publicacao: resposta.resultado } : { carga: 'convite' };
}
