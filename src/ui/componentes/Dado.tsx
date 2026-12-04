import type { ReactNode } from 'react';

interface PropsDoDado {
  rotulo: string;
  valor: string;
  /** Botão ao lado do valor. */
  acao?: ReactNode;
}

/** Um dado em leitura: rótulo, valor em texto e, se couber, uma ação ao lado. */
export function Dado({ rotulo, valor, acao }: PropsDoDado) {
  return (
    <div className="flex w-full max-w-md flex-wrap items-center justify-between gap-3">
      <dl className="min-w-0 wrap-anywhere">
        <dt className="font-bold text-marca">{rotulo}</dt>
        <dd>{valor}</dd>
      </dl>
      {acao}
    </div>
  );
}
