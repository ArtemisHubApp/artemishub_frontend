import type { Mensagem } from '../../dominio/conversa';

/** A conversa que ainda não existe no backend: ela é criada no primeiro envio. */
export const NOVA = 'nova';

/** O que dizer sobre o último envio. */
export type AvisoDoEnvio =
  /** O backend recusou ou descartou: o aviso vale até aparecer uma resposta que não havia. */
  | { tipo: 'ocupada' | 'expirada'; conhecidas: Envio['conhecidas'] }
  | { tipo: 'naoEnviada'; erro?: unknown }
  /** A conversa nasceu com o currículo ligado sem ela ter sido avisada: a pergunta ficou. */
  | { tipo: 'comCurriculo' }
  /** Não deu para reler a conversa: reenviar poderia duplicar a pergunta. */
  | { tipo: 'semConfirmar'; envio: Envio };

export interface Envio {
  texto: string;
  /** Mensagens que já estavam no histórico antes de perguntar. */
  conhecidas: ReadonlySet<string>;
}

export interface Chat {
  mensagens: Mensagem[];
  carga: 'carregando' | 'pronta' | 'falha' | 'inexistente';
  falha?: unknown;
  /** A pergunta em espera. */
  pendente?: string;
  aviso?: AvisoDoEnvio;
  /** O currículo vai junto com a próxima pergunta. Na conversa nova: há um guardado, e ela foi avisada. */
  usaCurriculo?: boolean;
  /** Pediu-se para ligar e não se sabe se ligou. */
  curriculoIncerto?: boolean;
  desligando?: boolean;
  /** Ela acabou de desligar nesta tela. */
  desligouAqui?: boolean;
}

const SEM_CONVERSA: Chat = { mensagens: [], carga: 'pronta' };
const NAO_LIDA: Chat = { mensagens: [], carga: 'carregando' };

export type Chats = Readonly<Record<string, Chat>>;

export const chatDe = (chats: Chats, chave: string): Chat => chats[chave] ?? (chave === NOVA ? SEM_CONVERSA : NAO_LIDA);
