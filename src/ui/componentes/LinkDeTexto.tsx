import type { ReactNode } from 'react';
import { Link } from 'react-router';

const VARIANTES = {
  destaque: 'font-bold text-acao',
  discreto: 'font-normal text-texto',
} as const;

interface PropsDoLinkDeTexto {
  para: string;
  /** `discreto` não disputa atenção com a ação da tela; continua sublinhado. */
  variante?: keyof typeof VARIANTES;
  children: ReactNode;
}

/** Link dentro de um texto ou formulário, com alvo de toque de 44 px. */
export function LinkDeTexto({ para, variante = 'destaque', children }: PropsDoLinkDeTexto) {
  return (
    <Link to={para} className={`inline-flex min-h-11 items-center underline underline-offset-4 hover:text-marca ${VARIANTES[variante]}`}>
      {children}
    </Link>
  );
}
