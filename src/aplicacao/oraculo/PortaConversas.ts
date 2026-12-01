import type { Conversa, Mensagem } from '../../dominio/conversa';

export interface PaginaDeConversas {
  itens: Conversa[];
  /** Cursor da página seguinte; null na última. */
  proximo: string | null;
}

export interface PortaConversas {
  listar(cursor?: string): Promise<PaginaDeConversas>;
  criar(): Promise<Conversa>;
  /** As mensagens, da mais antiga para a mais nova. */
  obter(id: string): Promise<Mensagem[]>;
  /** Devolve a pergunta e a resposta gravadas; pode levar mais de um minuto. */
  perguntar(id: string, texto: string): Promise<Mensagem[]>;
}
