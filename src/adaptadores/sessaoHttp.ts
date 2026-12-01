import { ErroApi } from '../aplicacao/erros';
import type { PortaSessao } from '../aplicacao/sessao/PortaSessao';
import type { Usuaria } from '../dominio/usuaria';
import { criarApi } from './api/cliente';

/** PortaSessao sobre a API HTTP. */
export function criarSessaoHttp(api = criarApi()): PortaSessao {
  const paraUsuaria = ({ id, nome, email }: Usuaria): Usuaria => ({ id, nome, email });
  return {
    async obterUsuaria() {
      try {
        return paraUsuaria(await api.conta());
      } catch (erro) {
        if (erro instanceof ErroApi && erro.status === 401) return null;
        throw erro;
      }
    },
    entrar: (email, senha) => api.entrar({ email, senha }),
    sair: () => api.sair(),
    cadastrar: (dados) => api.cadastrar(dados),
    renomear: async (nome) => paraUsuaria(await api.renomear({ nome })),
    textoDoConsentimento: async (signal) => (await api.consentimento(signal)).texto,
    aoExpirar: (ouvinte) => api.aoPerderSessao(ouvinte),
  };
}
