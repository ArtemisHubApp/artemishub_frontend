import { ErroApi } from '../aplicacao/erros';
import type { PortaSessao } from '../aplicacao/sessao/PortaSessao';
import { criarApi } from './api/cliente';

/** PortaSessao sobre a API HTTP. */
export function criarSessaoHttp(api = criarApi()): PortaSessao {
  return {
    async obterUsuaria() {
      try {
        const { id, nome, email } = await api.conta();
        return { id, nome, email };
      } catch (erro) {
        if (erro instanceof ErroApi && erro.status === 401) return null;
        throw erro;
      }
    },
    entrar: (email, senha) => api.entrar({ email, senha }),
    sair: () => api.sair(),
    cadastrar: (dados) => api.cadastrar(dados),
    textoDoConsentimento: async (signal) => (await api.consentimento(signal)).texto,
    aoExpirar: (ouvinte) => api.aoPerderSessao(ouvinte),
  };
}
