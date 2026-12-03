import type { ReactNode } from 'react';
import { Marca } from '../componentes/Marca';

interface PropsDaEstrutura {
  aoTerminarDepois?: () => void;
  rotuloDeSair?: string;
  children: ReactNode;
}

/** Moldura própria do onboarding: marca, "Terminar depois" e o passo, sem as abas. */
export function EstruturaDoOnboarding({
  aoTerminarDepois,
  rotuloDeSair = 'Terminar depois',
  children,
}: PropsDaEstrutura) {
  return (
    <div className="min-h-dvh bg-fundo">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-seguro pt-4">
        <Marca tamanho="pequena" />
        {aoTerminarDepois && (
          <button
            type="button"
            onClick={aoTerminarDepois}
            className="min-h-11 rounded-pilula px-3 font-bold text-marca underline-offset-4 hover:underline"
          >
            {rotuloDeSair}
          </button>
        )}
      </header>
      <main className="mx-auto max-w-6xl px-seguro pt-6 pb-4 lg:pt-12">{children}</main>
    </div>
  );
}
