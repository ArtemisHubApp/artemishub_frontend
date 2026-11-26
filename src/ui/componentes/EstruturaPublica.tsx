import type { ReactNode } from 'react';
import { Marca } from './Marca';

/** Moldura das telas sem menu: entrar, criar conta, aviso e a espera pela sessão. */
export function EstruturaPublica({ children }: { children: ReactNode }) {
  return (
    <main
      id="conteudo"
      tabIndex={-1}
      className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center gap-8 px-seguro max-[24.374rem]:px-3 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] outline-none"
    >
      <div className="flex justify-center">
        <Marca />
      </div>
      {children}
    </main>
  );
}
