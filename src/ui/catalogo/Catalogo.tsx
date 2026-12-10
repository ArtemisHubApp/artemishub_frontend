import { EXEMPLOS_BASICOS } from './exemplosBasicos';
import { EXEMPLOS_DE_FILTROS } from './exemplosDeFiltros';
import { EXEMPLOS_DE_NAVEGACAO } from './exemplosDeNavegacao';
import { TemaFixo } from './TemaFixo';
import { Tokens } from './Tokens';
import { TEMAS_DO_CATALOGO } from './temasDoCatalogo';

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
          <div className="grid gap-4 lg:grid-cols-2">
            {TEMAS_DO_CATALOGO.map((tema) => (
              // A cópia escura é só para ver: fora do Tab e do leitor de tela, para não repetir landmarks e controles.
              <TemaFixo key={tema} tema={tema}>
                <div
                  data-tema={tema}
                  inert={tema === 'escuro'}
                  aria-hidden={tema === 'escuro' || undefined}
                  className="min-w-0 rounded-cartao border border-dashed border-borda-campo bg-fundo p-4 text-texto sm:p-6"
                >
                  {exemplo}
                </div>
              </TemaFixo>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
