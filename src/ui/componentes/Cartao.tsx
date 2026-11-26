import type { ReactNode } from 'react';

export type VarianteDoCartao = 'superficie' | 'suave';

const VARIANTES: Record<VarianteDoCartao, string> = {
  superficie: 'border border-borda bg-superficie shadow-cartao',
  suave: 'bg-superficie-suave',
};

interface PropsDoCartao {
  variante?: VarianteDoCartao;
  children: ReactNode;
}

/** Bloco de conteúdo do design system, nas variantes superficie e suave. */
export function Cartao({ variante = 'superficie', children }: PropsDoCartao) {
  return (
    <section className={`flex flex-col items-start gap-4 rounded-cartao p-6 sm:p-8 ${VARIANTES[variante]}`}>
      {children}
    </section>
  );
}
