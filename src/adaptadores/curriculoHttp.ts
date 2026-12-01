import type { PortaCurriculo } from '../aplicacao/curriculo/PortaCurriculo';
import { ErroApi } from '../aplicacao/erros';
import { criarApi } from './api/cliente';

const naoHa = (erro: unknown) => erro instanceof ErroApi && erro.status === 404;

/** PortaCurriculo sobre a API HTTP; use o mesmo `api` da sessão, para o 401 encerrá-la. */
export function criarCurriculoHttp(api = criarApi()): PortaCurriculo {
  return {
    ler(arquivo, signal) {
      const formulario = new FormData();
      // Sem o nome original, que costuma trazer o nome dela; o backend reconhece o tipo pelo conteúdo.
      formulario.append('arquivo', arquivo, 'curriculo');
      return api.lerCurriculo(formulario, signal);
    },
    async salvar(curriculo) {
      await api.salvarCurriculo(curriculo);
    },
    async obter() {
      try {
        const { texto, atualizado_em } = await api.curriculo();
        return { texto, atualizadoEm: atualizado_em };
      } catch (erro) {
        if (naoHa(erro)) return null;
        throw erro;
      }
    },
    async apagar() {
      await api.apagarCurriculo().catch((erro: unknown) => {
        if (!naoHa(erro)) throw erro;
      });
    },
  };
}
