import type { PortaConversas } from '../aplicacao/oraculo/PortaConversas';
import type { Conversa, Mensagem } from '../dominio/conversa';
import { ErroApi } from '../aplicacao/erros';
import { criarApi } from './api/cliente';
import type { components } from './api/tipos.gen';

type Esquemas = components['schemas'];

const paraConversa = ({ id, titulo }: Esquemas['ConversaSaida']): Conversa => ({ id, titulo });

const paraMensagem = ({ id, papel, texto, pergunta_id }: Esquemas['MensagemSaida']): Mensagem => ({
  id,
  autora: papel,
  texto,
  perguntaId: pergunta_id,
});

const naoHa = (erro: unknown) => erro instanceof ErroApi && erro.status === 404;

/** PortaConversas sobre a API HTTP; use o mesmo `api` da sessão, para o 401 encerrá-la. */
export function criarConversasHttp(api = criarApi()): PortaConversas {
  return {
    async listar(cursor) {
      const { itens, proximo } = await api.conversas(cursor);
      return { itens: itens.map(paraConversa), proximo };
    },
    async criar() {
      const criada = await api.criarConversa();
      return { ...paraConversa(criada), usaCurriculo: criada.usa_curriculo };
    },
    async obter(id) {
      const { mensagens, usa_curriculo } = await api.conversa(id);
      return { mensagens: mensagens.map(paraMensagem), usaCurriculo: usa_curriculo };
    },
    async usarCurriculo(id, usar) {
      await api.usarCurriculo(id, { usa_curriculo: usar });
    },
    async perguntar(id, texto) {
      const { pergunta, resposta } = await api.perguntar(id, { pergunta: texto });
      return [pergunta, resposta].map(paraMensagem);
    },
    async apagar(id) {
      await api.apagarConversa(id).catch((erro: unknown) => {
        if (!naoHa(erro)) throw erro;
      });
    },
    async apagarTodas() {
      await api.apagarConversas();
    },
  };
}
