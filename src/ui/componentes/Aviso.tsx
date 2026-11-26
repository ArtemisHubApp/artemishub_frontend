import type { ReactNode } from 'react';

export type VarianteDoAviso = 'erro' | 'informacao';

const ESTILOS: Record<VarianteDoAviso, string> = {
  erro: 'border border-acao text-acao font-bold',
  informacao: 'bg-superficie-suave text-marca',
};

interface PropsDoAviso {
  variante: VarianteDoAviso;
  children: ReactNode;
}

/** Mensagem anunciada pelo leitor de tela: erro interrompe (alert), informação espera (status). */
export function Aviso({ variante, children }: PropsDoAviso) {
  return (
    <p role={variante === 'erro' ? 'alert' : 'status'} className={`rounded-campo px-4.5 py-3.5 ${ESTILOS[variante]}`}>
      {children}
    </p>
  );
}
