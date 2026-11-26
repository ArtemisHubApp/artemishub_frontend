import type { Dispatch, SetStateAction } from 'react';
import { normalizarNome } from '../../dominio/cadastro';
import type { Usuaria } from '../../dominio/usuaria';
import { ErroApi, NomeNaoConfirmado } from '../erros';
import type { Estado } from './estado';
import type { PortaSessao } from './PortaSessao';

/** Troca o nome e devolve o que ficou salvo. Sem resposta, confere a conta antes de afirmar algo. */
export function renomeadorDeConta(porta: PortaSessao, setEstado: Dispatch<SetStateAction<Estado>>) {
  /** Só vale se a conta na tela ainda for a mesma: a resposta pode chegar atrasada. */
  const aplicar = (nova: Usuaria) =>
    setEstado((atual) =>
      atual.fase === 'logada' && atual.usuaria.id === nova.id ? { fase: 'logada', usuaria: nova } : atual,
    );

  return async function renomear(nome: string): Promise<string> {
    try {
      const nova = await porta.renomear(nome);
      aplicar(nova);
      return nova.nome;
    } catch (erro) {
      if (!(erro instanceof ErroApi && erro.rede)) throw erro;
      const conta = await porta.obterUsuaria().catch(() => {
        throw new NomeNaoConfirmado();
      });
      if (conta) aplicar(conta);
      if (conta?.nome !== normalizarNome(nome)) throw erro;
      return conta.nome;
    }
  };
}
