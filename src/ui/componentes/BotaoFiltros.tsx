import type { Ref } from 'react';
import { Icone } from './Icone';

interface Props {
  /** Quantos filtros estão ligados: vão no nome acessível e na bolinha. */
  ligados: number;
  aoAbrir: () => void;
  ref?: Ref<HTMLButtonElement>;
}

/** No celular, o botão de ícone que abre a folha de filtros, com a bolinha de quantos estão ligados. */
export function BotaoFiltros({ ligados, aoAbrir, ref }: Props) {
  return (
    <button
      ref={ref}
      type="button"
      aria-haspopup="dialog"
      aria-label={ligados ? `Filtros, ${ligados} ${ligados === 1 ? 'ligado' : 'ligados'}` : 'Filtros'}
      onClick={aoAbrir}
      className="relative grid size-12 shrink-0 place-items-center rounded-campo border border-borda-campo bg-superficie text-marca"
    >
      <Icone nome="filtros" tamanho={22} />
      {ligados > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-pilula bg-acao px-1 text-sm font-bold text-texto-sobre-acao"
        >
          {ligados}
        </span>
      )}
    </button>
  );
}
