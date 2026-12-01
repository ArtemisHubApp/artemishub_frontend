import type { Dispatch, SetStateAction } from 'react';
import { mesmoEmail } from '../../dominio/email';
import type { Usuaria } from '../../dominio/usuaria';
import { ErroApi, SessaoNaoAberta } from '../erros';
import { comDuvida, confirmarSemSessao, semCulparConexao, type Estado } from './estado';
import type { PortaSessao } from './PortaSessao';

/** O login visto pela tela: o que ela mostra tem de ser o que o cookie diz. */
export function abridorDeSessao(porta: PortaSessao, setEstado: Dispatch<SetStateAction<Estado>>) {
  /** Quem o cookie diz que está logada; undefined (e a dúvida no estado) quando não dá para saber. */
  async function conferirCookie(): Promise<Usuaria | null | undefined> {
    try {
      return await porta.obterUsuaria();
    } catch (erro) {
      setEstado(comDuvida({ tipo: 'semConferir', erro }));
      return undefined;
    }
  }

  /**
   * Faz o login e diz se a sessão ficou aberta na tela. `aindaEsperando` é perguntado depois: se ela
   * já foi para outra tela, a sessão é desfeita em vez de puxá-la de volta.
   */
  return async function abrir(email: string, senha: string, aindaEsperando: () => boolean): Promise<boolean> {
    let semResposta: ErroApi | undefined;
    try {
      await porta.entrar(email, senha);
    } catch (erro) {
      if (!(erro instanceof ErroApi && erro.rede)) {
        setEstado(semCulparConexao);
        throw erro;
      }
      // O cookie pode ter sido gravado mesmo assim: a conferência decide.
      semResposta = erro;
    }
    const usuaria = await conferirCookie();
    if (usuaria === undefined) return false;
    if (!usuaria) {
      setEstado(confirmarSemSessao);
      throw semResposta ?? new SessaoNaoAberta();
    }
    // Sem resposta, o cookie pode ser de antes: outra conta não se abre sem ela pedir.
    if (semResposta && !mesmoEmail(usuaria.email, email)) {
      setEstado(comDuvida({ tipo: 'outraConta' }));
      return false;
    }
    if (!aindaEsperando()) {
      try {
        await porta.sair();
        return false;
      } catch {
        // Não deu para desfazer: se o cookie continua valendo, a tela precisa mostrar isso.
        if (!(await conferirCookie())) return false;
      }
    }
    setEstado({ fase: 'logada', usuaria });
    return true;
  };
}
