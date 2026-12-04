import { mesmoFiltro, TEMAS, type Filtro } from '../../dominio/rede';

const FILTROS: readonly { rotulo: string; filtro: Filtro }[] = [
  { rotulo: 'Para você', filtro: { tipo: 'todos' } },
  ...TEMAS.map((t) => ({ rotulo: t.rotulo, filtro: { tipo: 'tema', tema: t.codigo } as Filtro })),
  { rotulo: 'Salvas', filtro: { tipo: 'salvas' } },
];

interface Props {
  filtro: Filtro;
  aoEscolher: (filtro: Filtro) => void;
}

/** Botões que ligam um filtro de cada vez; quebram linha em tela estreita. */
export function FiltrosDaRede({ filtro, aoEscolher }: Props) {
  return (
    <div role="group" aria-label="Filtrar por tema" className="flex flex-wrap gap-2.5">
      {FILTROS.map(({ rotulo, filtro: deste }) => {
        const ligado = mesmoFiltro(filtro, deste);
        return (
          <button
            key={rotulo}
            type="button"
            aria-pressed={ligado}
            onClick={() => aoEscolher(deste)}
            className={`min-h-11 rounded-pilula border px-4.5 font-bold motion-safe:transition-colors ${
              ligado
                ? 'border-marca bg-marca text-texto-sobre-acao'
                : 'border-borda-acao bg-superficie text-marca hover:bg-superficie-suave'
            }`}
          >
            {rotulo}
          </button>
        );
      })}
    </div>
  );
}
