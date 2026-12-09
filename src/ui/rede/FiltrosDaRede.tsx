import { mesmoFiltro, TEMAS, type Filtro } from '../../dominio/rede';
import { Pilula } from '../componentes/Pilula';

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
          <Pilula key={rotulo} ligada={ligado} aoClicar={() => aoEscolher(deste)}>
            {rotulo}
          </Pilula>
        );
      })}
    </div>
  );
}
