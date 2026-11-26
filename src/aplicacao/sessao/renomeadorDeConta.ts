import type { Dispatch, SetStateAction } from 'react';
import { normalizarNome } from '../../dominio/cadastro';
import type { Usuaria } from '../../dominio/usuaria';
import { ContaTrocada, ErroApi, NomeNaoConfirmado } from '../erros';
import type { Estado } from './estado';
import type { PortaSessao } from './PortaSessao';

/** Troca o nome e devolve o que ficou salvo. Sem resposta, confere a conta antes de afirmar algo. */
export function renomeadorDeConta(porta: PortaSessao, setEstado: Dispatch<SetStateAction<Estado>>) {
  /** Só vale se a tela ainda mostra a conta pedida: a resposta pode chegar atrasada. */
  const aplicar = (pedida: string, nova: Usuaria, contaTrocada = false) =>
    setEstado((atual) =>
      atual.fase === 'logada' && atual.usuaria.id === pedida ? { fase: 'logada', usuaria: nova, contaTrocada } : atual,
    );

  /** O cookie é de outra conta: relê a sessão e mostra a verdadeira; sem conseguir, não mostra nenhuma. */
  async function mostrarContaDeAgora(pedida: string): Promise<never> {
    try {
      const atual = await porta.obterUsuaria();
      if (atual) aplicar(pedida, atual, true);
    } catch (erro) {
      setEstado({ fase: 'falha', erro });
    }
    throw new ContaTrocada();
  }

  return async function renomear(pedida: string, nome: string): Promise<string> {
    let nova: Usuaria;
    try {
      nova = await porta.renomear(nome);
    } catch (erro) {
      if (!(erro instanceof ErroApi && erro.rede)) throw erro;
      const conta = await porta.obterUsuaria().catch(() => {
        throw new NomeNaoConfirmado();
      });
      if (!conta) throw erro;
      if (conta.id !== pedida) return mostrarContaDeAgora(pedida);
      aplicar(pedida, conta);
      if (conta.nome !== normalizarNome(nome)) throw erro;
      return conta.nome;
    }
    if (nova.id !== pedida) return mostrarContaDeAgora(pedida);
    aplicar(pedida, nova);
    return nova.nome;
  };
}
