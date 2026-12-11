import { SuasConversas } from './SuasConversas';

/** À direita no computador: "Suas conversas" e a frase do desenho. */
export function ColunaDasConversas({ atual }: { atual?: string }) {
  return (
    <div className="flex w-70 shrink-0 flex-col gap-5">
      <section aria-labelledby="suas-conversas" className="flex flex-col gap-3.5 rounded-cartao border border-borda bg-superficie p-6 shadow-cartao ring-1 ring-inset ring-borda-peca">
        <h2 id="suas-conversas" className="font-titulo text-3xl leading-tight">
          Suas conversas
        </h2>
        <SuasConversas atual={atual} />
      </section>
      <p className="rounded-cartao bg-superficie-suave p-6 font-titulo text-2xl leading-tight text-titulo">
        Você não precisa soar “perfeita”. Precisa soar dona do que fez.
      </p>
    </div>
  );
}
