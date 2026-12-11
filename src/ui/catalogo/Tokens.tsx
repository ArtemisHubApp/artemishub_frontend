import type { CSSProperties } from 'react';
import estilo from '../estilo.css?raw';
import { TEMAS_DO_CATALOGO } from './temasDoCatalogo';

type Grupo = 'color' | 'font' | 'radius' | 'shadow' | 'spacing';

const GRUPOS: Record<Grupo, { titulo: string; amostra: (variavel: string) => CSSProperties }> = {
  color: { titulo: 'Cores', amostra: (v) => ({ background: v }) },
  font: { titulo: 'Fontes', amostra: (v) => ({ fontFamily: v }) },
  radius: { titulo: 'Raios', amostra: (v) => ({ borderRadius: v }) },
  shadow: { titulo: 'Sombras', amostra: (v) => ({ boxShadow: v }) },
  spacing: { titulo: 'Espaços', amostra: (v) => ({ height: v }) },
};

/** Lido do próprio estilo.css (cada token uma vez, mesmo repetido nos blocos dos temas): token novo aparece aqui sozinho. */
const TOKENS = [
  ...new Set([...estilo.matchAll(/^\s*--(color|font|radius|shadow|spacing)-([a-z-]+):/gm)].map(([, grupo, nome]) => `${grupo}|${nome}`)),
].map((chave) => {
  const [grupo = '', nome = ''] = chave.split('|');
  return { grupo: grupo as Grupo, token: `--${grupo}-${nome}` };
});


function Amostra({ grupo, token }: { grupo: Grupo; token: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-12 shrink-0 items-center justify-center overflow-hidden border border-borda bg-superficie"
      style={GRUPOS[grupo].amostra(`var(${token})`)}
    >
      {grupo === 'font' && 'Aa'}
    </span>
  );
}

export function Tokens() {
  return (
    <section aria-labelledby="tokens" className="flex flex-col gap-6">
      <h2 id="tokens" className="font-titulo text-3xl">
        Tokens
      </h2>
      {(Object.keys(GRUPOS) as Grupo[]).map((grupo) => (
        <div key={grupo} className="flex flex-col gap-3">
          <h3 className="font-bold text-marca">{GRUPOS[grupo].titulo}</h3>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TOKENS.filter((item) => item.grupo === grupo).map(({ token }) => (
              <li key={token} className="flex items-center gap-3 text-sm">
                {grupo === 'color' ? (
                  // A cor no claro e no escuro: cada amostra lê o valor do tema em volta.
                  TEMAS_DO_CATALOGO.map((tema) => (
                    <span key={tema} data-tema={tema} title={tema} className="rounded-campo bg-fundo p-1">
                      <Amostra grupo={grupo} token={token} />
                    </span>
                  ))
                ) : (
                  <Amostra grupo={grupo} token={token} />
                )}
                <code className="break-all">{token}</code>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
