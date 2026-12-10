import type { ReactNode } from 'react';
import { Link } from 'react-router';

const VARIANTES = {
  destaque: 'font-bold text-acao-texto',
  discreto: 'font-normal text-texto',
} as const;

interface PropsDoLinkDeTexto {
  para: string;
  /** `discreto` não disputa atenção com a ação da tela; continua sublinhado. */
  variante?: keyof typeof VARIANTES;
  /** Dentro de uma frase que quebra em linhas: o link acompanha o texto, sem alvo de 44 px (WCAG 2.5.8, exceção de link em texto). */
  naFrase?: boolean;
  children: ReactNode;
}

/** Link dentro de um texto ou formulário, com alvo de toque de 44 px. */
export function LinkDeTexto({ para, variante = 'destaque', naFrase = false, children }: PropsDoLinkDeTexto) {
  const caixa = naFrase ? '' : 'inline-flex min-h-11 items-center ';
  return (
    <Link to={para} className={`${caixa}underline underline-offset-4 hover:text-marca ${VARIANTES[variante]}`}>
      {children}
    </Link>
  );
}
