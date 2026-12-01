import type { ReactNode, Ref } from 'react';

export type VarianteDoAviso = 'erro' | 'informacao';

const ESTILOS: Record<VarianteDoAviso, string> = {
  erro: 'text-acao',
  // Vazio, continua na árvore de acessibilidade (região viva) sem ocupar espaço.
  informacao: 'text-marca empty:sr-only',
};

interface PropsDoAviso {
  variante: VarianteDoAviso;
  children: ReactNode;
  /** Para levar o foco ao aviso por programa. */
  ref?: Ref<HTMLParagraphElement>;
}

/**
 * Mensagem anunciada pelo leitor de tela: erro interrompe (alert), informação espera (status).
 * Texto sem caixa nem borda, para não se confundir com um botão ou um campo.
 */
export function Aviso({ variante, children, ref }: PropsDoAviso) {
  return (
    <p
      ref={ref}
      tabIndex={ref ? -1 : undefined}
      role={variante === 'erro' ? 'alert' : 'status'}
      className={`font-bold ${ESTILOS[variante]}`}
    >
      {children}
    </p>
  );
}
