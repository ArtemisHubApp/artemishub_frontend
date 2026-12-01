import type { PortaConversas } from '../aplicacao/oraculo/PortaConversas';
import type { Conversa, Mensagem } from '../dominio/conversa';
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

/** PortaConversas sobre a API HTTP; use o mesmo `api` da sessão, para o 401 encerrá-la. */
export function criarConversasHttp(api = criarApi()): PortaConversas {
  return {
    async listar(cursor) {
      const { itens, proximo } = await api.conversas(cursor);
      return { itens: itens.map(paraConversa), proximo };
    },
    criar: async () => paraConversa(await api.criarConversa()),
    obter: async (id) => (await api.conversa(id)).mensagens.map(paraMensagem),
    async perguntar(id, texto) {
      const { pergunta, resposta } = await api.perguntar(id, { pergunta: texto });
      return [pergunta, resposta].map(paraMensagem);
    },
  };
}
