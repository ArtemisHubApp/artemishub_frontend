import type { ReactNode } from 'react';
import { Link } from 'react-router';

/** Link dentro de um texto ou formulário, com alvo de toque de 44 px. */
export function LinkDeTexto({ para, children }: { para: string; children: ReactNode }) {
  return (
    <Link to={para} className="inline-flex min-h-11 items-center font-bold text-acao underline underline-offset-4 hover:text-marca">
      {children}
    </Link>
  );
}
