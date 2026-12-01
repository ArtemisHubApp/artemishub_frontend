import type { CSSProperties } from 'react';
import estilo from '../estilo.css?raw';

type Grupo = 'color' | 'font' | 'radius' | 'shadow' | 'spacing';

const GRUPOS: Record<Grupo, { titulo: string; amostra: (variavel: string) => CSSProperties }> = {
  color: { titulo: 'Cores', amostra: (v) => ({ background: v }) },
  font: { titulo: 'Fontes', amostra: (v) => ({ fontFamily: v }) },
  radius: { titulo: 'Raios', amostra: (v) => ({ borderRadius: v }) },
  shadow: { titulo: 'Sombras', amostra: (v) => ({ boxShadow: v }) },
  spacing: { titulo: 'Espaços', amostra: (v) => ({ height: v }) },
};

/** Lido do próprio estilo.css: token novo aparece aqui sem mexer no catálogo. */
const TOKENS = [...estilo.matchAll(/^\s*--(color|font|radius|shadow|spacing)-([a-z-]+):/gm)].map(
  ([, grupo, nome]) => ({ grupo: grupo as Grupo, token: `--${grupo}-${nome}` }),
);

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
                <span
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center overflow-hidden border border-borda bg-superficie"
                  style={GRUPOS[grupo].amostra(`var(${token})`)}
                >
                  {grupo === 'font' && 'Aa'}
                </span>
                <code className="break-all">{token}</code>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
