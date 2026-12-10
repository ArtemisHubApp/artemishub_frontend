interface PropsDaBarraDaFlecha {
  atual: number;
  total: number;
  /** O alvo foi escolhido: a flecha acerta o centro e o anel se abre. */
  acertou: boolean;
}

/** Progresso do onboarding: o texto é lido; a barra, a flecha e o alvo são decorativos. */
export function BarraDaFlecha({ atual, total, acertou }: PropsDaBarraDaFlecha) {
  const extra = atual > total;
  const feitas = Math.min(Math.max(atual - 1, 0) + (acertou ? 1 : 0), total);
  const largura = extra ? 100 : (feitas / total) * 100;
  return (
    <div className="flex items-center gap-7 overflow-x-clip py-2" data-acertou={acertou || extra ? 'sim' : 'nao'}>
      <p className="shrink-0 text-base font-bold text-marca">
        {extra ? 'Extra, opcional' : `Pergunta ${atual} de ${total}`}
      </p>
      <div aria-hidden="true" className="relative flex h-6 min-w-0 flex-1 items-center">
        <div className="h-0.5 w-full rounded-pilula bg-grafico-trilho" />
        <div
          className="absolute top-1/2 left-0 h-0.5 -translate-y-1/2 rounded-pilula bg-grafico-forte transition-[width] duration-(--duracao-flecha) ease-(--ease-saida)"
          style={{ width: `${largura}%` }}
        />
        <span
          className="absolute top-1/2 -translate-x-full -translate-y-1/2 text-acao-texto transition-[left] duration-(--duracao-flecha) ease-(--ease-saida)"
          style={{ left: `${largura}%` }}
        >
          <svg viewBox="0 0 24 20" className="h-4 w-5">
            <path d="M2 10h18M13 3l8 7-8 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </span>
        <span className="relative ml-2 grid size-6 shrink-0 place-items-center rounded-full border-2 border-acao-texto">
          <span className={`size-2 rounded-full ${acertou || extra ? 'bg-grafico-forte' : 'bg-grafico-trilho'}`} />
          {acertou && (
            <span className="absolute inset-0 animate-[anel_var(--duracao-flecha)_var(--ease-saida)_2] rounded-full border-2 border-acao-texto opacity-0" />
          )}
        </span>
      </div>
    </div>
  );
}
