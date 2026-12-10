import type { Preferencia, Tema } from '../../dominio/tema';

/** Onde a preferência de tema mora (no aparelho) e como o tema chega à página. */
export interface PortaDoTema {
  ler(): Preferencia;
  /** Nunca lança: sem armazenamento, a escolha vale só até fechar a página. */
  gravar(preferencia: Preferencia): void;
  sistemaEscuro(): boolean;
  /** Chama o ouvinte quando o tema do sistema muda; devolve como parar. */
  observarSistema(aoMudar: (escuro: boolean) => void): () => void;
  /** Chama o ouvinte quando outra aba grava uma preferência; devolve como parar. */
  observarOutraAba(aoMudar: (preferencia: Preferencia) => void): () => void;
  /** Põe o tema na página: data-tema, cor da barra e favicon. */
  aplicar(tema: Tema): void;
}
