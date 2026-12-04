import type { ReactNode, Ref } from 'react';
import { Link } from 'react-router';

const BASE =
  'inline-flex min-h-11 items-center justify-center rounded-pilula border px-4.5 font-bold whitespace-nowrap motion-safe:transition-colors';
const LIGADA = 'border-marca bg-marca text-texto-sobre-acao';
const DESLIGADA = 'border-borda-acao bg-superficie text-marca hover:bg-superficie-suave';

/** As classes da pílula; o `FiltroSuspenso` usa a mesma base. */
export function classesDaPilula(ligada: boolean): string {
  return `${BASE} ${ligada ? LIGADA : DESLIGADA}`;
}

type PropsDaPilula = {
  ligada: boolean;
  children: ReactNode;
} & (
  | { /** Botão de ligar e desligar um filtro. */ aoClicar: () => void; para?: never; ref?: Ref<HTMLButtonElement> }
  | { /** Link de navegação: ligada é a página atual. */ para: string; aoClicar?: never; ref?: never }
);

/** Pílula: botão de ligar (`aria-pressed`) ou link de navegação (`aria-current="page"`). */
export function Pilula({ ligada, children, aoClicar, para, ref }: PropsDaPilula) {
  if (para !== undefined) {
    return (
      <Link to={para} aria-current={ligada ? 'page' : undefined} className={classesDaPilula(ligada)}>
        {children}
      </Link>
    );
  }
  return (
    <button ref={ref} type="button" aria-pressed={ligada} onClick={aoClicar} className={classesDaPilula(ligada)}>
      {children}
    </button>
  );
}
