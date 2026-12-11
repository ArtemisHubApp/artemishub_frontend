import type { Conversa, Mensagem } from '../../dominio/conversa';

export interface PaginaDeConversas {
  itens: Conversa[];
  /** Cursor da página seguinte; null na última. */
  proximo: string | null;
}

export interface ConversaLida {
  /** Da mais antiga para a mais nova. */
  mensagens: Mensagem[];
  /** Ligado, o texto do currículo vai junto com cada pergunta. */
  usaCurriculo: boolean;
}

export interface PortaConversas {
  listar(cursor?: string): Promise<PaginaDeConversas>;
  /** Nasce com o currículo ligado quando há um guardado. */
  criar(): Promise<Conversa & { usaCurriculo: boolean }>;
  obter(id: string): Promise<ConversaLida>;
  /** Liga ou desliga o currículo na conversa; ligar sem currículo guardado falha com 409. */
  usarCurriculo(id: string, usar: boolean): Promise<void>;
  /** Devolve a pergunta e a resposta gravadas; pode levar mais de um minuto. */
  perguntar(id: string, texto: string): Promise<Mensagem[]>;
  /** Apagar o que já não existe não é erro. */
  apagar(id: string): Promise<void>;
  /** Todas as conversas da conta. */
  apagarTodas(): Promise<void>;
}
