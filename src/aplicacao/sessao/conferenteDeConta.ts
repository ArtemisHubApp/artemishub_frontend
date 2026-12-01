import type { Dispatch, SetStateAction } from 'react';
import { ContaTrocada, SessaoNaoAberta } from '../erros';
import type { ContaTrocadaComo, Estado } from './estado';
import type { PortaSessao } from './PortaSessao';

/**
 * O cookie é um só para todas as abas: confere se ele ainda é da conta que a tela mostra. Se for de
 * outra, a tela passa a mostrar a de agora, com aviso. Um 401 na leitura já encerra a sessão.
 */
export function conferenteDeConta(
  porta: PortaSessao,
  setEstado: Dispatch<SetStateAction<Estado>>,
  /** O que pode ter sido gravado se a conta mudou. */
  oQueSaiu: () => ContaTrocadaComo,
) {
  return async function conferirConta(pedida: string): Promise<void> {
    const atual = await porta.obterUsuaria();
    if (!atual) throw new SessaoNaoAberta();
    if (atual.id === pedida) return;
    const contaTrocada = oQueSaiu();
    setEstado((estado) =>
      estado.fase === 'logada' && estado.usuaria.id === pedida ? { fase: 'logada', usuaria: atual, contaTrocada } : estado,
    );
    throw new ContaTrocada();
  };
}
