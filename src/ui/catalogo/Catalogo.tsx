import { EXEMPLOS_BASICOS } from './exemplosBasicos';
import { EXEMPLOS_DE_FILTROS } from './exemplosDeFiltros';
import { EXEMPLOS_DE_NAVEGACAO } from './exemplosDeNavegacao';
import { Tokens } from './Tokens';

const EXEMPLOS = [...EXEMPLOS_BASICOS, ...EXEMPLOS_DE_FILTROS, ...EXEMPLOS_DE_NAVEGACAO];

/** Catálogo do design system em /catalogo, só no desenvolvimento. Peça nova entra aqui primeiro. */
export function Catalogo() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-10 sm:px-8">
      <header className="flex flex-col gap-3">
        <h1 className="font-titulo text-5xl text-titulo">Design system Artemis</h1>
        <p className="max-w-160 leading-relaxed text-texto-suave">
          Tokens em src/ui/estilo.css e componentes de src/ui/componentes. Telas só usam o que está aqui. Veja
          docs/design-system.md.
        </p>
      </header>
      <Tokens />
      {EXEMPLOS.map(({ nome, descricao, exemplo }) => (
        <section key={nome} aria-labelledby={`exemplo-${nome}`} className="flex flex-col gap-4">
          <h2 id={`exemplo-${nome}`} className="font-titulo text-3xl">
            {nome}
          </h2>
          <p className="text-texto-suave">{descricao}</p>
          <div className="rounded-cartao border border-dashed border-borda-campo bg-superficie p-4 sm:p-6">{exemplo}</div>
        </section>
      ))}
    </main>
  );
}
