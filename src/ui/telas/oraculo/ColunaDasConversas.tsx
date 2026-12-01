import { SuasConversas } from './SuasConversas';

/** À direita no computador: "Suas conversas" e a frase do desenho. */
export function ColunaDasConversas({ atual }: { atual?: string }) {
  return (
    <div className="sticky top-5 flex max-h-[calc(100dvh-2.5rem)] w-70 shrink-0 flex-col gap-5 overflow-y-auto">
      <section aria-labelledby="suas-conversas" className="flex shrink-0 flex-col gap-3.5 rounded-cartao border border-borda bg-superficie p-6 shadow-cartao">
        <h2 id="suas-conversas" className="font-titulo text-3xl leading-tight">
          Suas conversas
        </h2>
        <SuasConversas atual={atual} />
      </section>
      <p className="shrink-0 rounded-cartao bg-superficie-suave p-6 font-titulo text-2xl leading-tight text-acao">
        Você não precisa soar “perfeita”. Precisa soar dona do que fez.
      </p>
    </div>
  );
}
