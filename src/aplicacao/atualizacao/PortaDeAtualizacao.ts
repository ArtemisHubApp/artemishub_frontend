/** Troca de versão do app instalado. Nada recarrega sem ela pedir. */
export interface PortaDeAtualizacao {
  /** Chama o ouvinte quando há versão nova esperando, mesmo que já houvesse; devolve como parar. */
  aoHaverVersaoNova(ouvinte: () => void): () => void;
  atualizar(): void;
}
