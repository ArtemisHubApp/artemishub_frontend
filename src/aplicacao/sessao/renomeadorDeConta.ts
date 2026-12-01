import type { Dispatch, SetStateAction } from 'react';
import { normalizarNome } from '../../dominio/cadastro';
import type { Usuaria } from '../../dominio/usuaria';
import { ContaTrocada, ErroApi, NomeNaoConfirmado, SessaoNaoAberta } from '../erros';
import type { ContaTrocadaComo, Estado } from './estado';
import type { PortaSessao } from './PortaSessao';

/**
 * Troca o nome e devolve o que ficou salvo. Antes de gravar, confere se o cookie ainda é da conta da
 * tela (outra aba pode ter trocado); sem resposta ao gravar, confere de novo antes de afirmar algo.
 */
export function renomeadorDeConta(porta: PortaSessao, setEstado: Dispatch<SetStateAction<Estado>>, saindo: () => boolean) {
  /** Só vale se a tela ainda mostra a conta pedida: a resposta pode chegar atrasada. */
  const naContaPedida = (pedida: string, novo: Estado) =>
    setEstado((atual) => (atual.fase === 'logada' && atual.usuaria.id === pedida ? novo : atual));

  const aplicar = (pedida: string, usuaria: Usuaria, contaTrocada?: ContaTrocadaComo) =>
    naContaPedida(pedida, { fase: 'logada', usuaria, contaTrocada });

  /**
   * O cookie passou a ser de outra conta depois de o pedido sair: relê a sessão e mostra a verdadeira;
   * sem conseguir, não mostra nenhuma, a não ser que ela já tenha pedido para sair.
   */
  async function mostrarContaDeAgora(pedida: string): Promise<never> {
    try {
      const atual = await porta.obterUsuaria();
      if (atual) aplicar(pedida, atual, 'talvezGravado');
    } catch (erro) {
      if (!saindo()) naContaPedida(pedida, { fase: 'falha', erro });
    }
    throw new ContaTrocada();
  }

  return async function renomear(pedida: string, nome: string): Promise<string> {
    // Se a leitura falhar, o erro sobe e nada é enviado; um 401 aqui já encerra a sessão.
    const antes = await porta.obterUsuaria();
    if (!antes) throw new SessaoNaoAberta();
    if (antes.id !== pedida) {
      aplicar(pedida, antes, 'semGravar');
      throw new ContaTrocada();
    }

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
    // A troca pode ter acontecido entre a leitura e o envio.
    if (nova.id !== pedida) return mostrarContaDeAgora(pedida);
    aplicar(pedida, nova);
    return nova.nome;
  };
}
