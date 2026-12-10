import {
  ancoraDaEtiqueta,
  escala,
  formatarReais,
  rotulosQueCabem,
  type Ancora,
  type Percentis,
} from '../../dominio/mercado';

const DESLOCAMENTO: Record<Ancora, string> = {
  inicio: '-translate-x-3.5',
  meio: '-translate-x-1/2',
  fim: 'translate-x-[calc(0.875rem-100%)]',
};

const ROTULOS: [keyof Percentis, string][] = [
  ['p25', '25º percentil'],
  ['p50', 'Mediana'],
  ['p75', '75º percentil'],
];

function Rotulo({ texto, valor }: { texto: string; valor: number }) {
  return (
    <>
      <div className="text-sm text-texto-suave">{texto}</div>
      <div className="text-[0.9375rem] font-bold whitespace-nowrap">{formatarReais(valor)}</div>
    </>
  );
}

/**
 * Decorativo: a frase acima já diz os números. A flecha cai no ponto do salário, quando há. No
 * celular os rótulos não cabem sob os pontos e viram uma linha de três colunas.
 */
export function GraficoDaFaixa({ faixa, salario }: { faixa: Percentis; salario: number | null }) {
  const pos = escala(faixa, salario);
  const cabem = rotulosQueCabem(pos);
  return (
    <div aria-hidden="true" className="flex flex-col gap-3">
      <div className="relative mx-2 h-29 sm:h-44">
        <div className="absolute inset-x-0 top-22 h-4 rounded-pilula bg-linear-to-r from-grafico-faixa-inicio via-faixa-meio via-55% to-faixa-fim" />
        {(['p25', 'p75'] as const).map((chave) => (
          <div
            key={chave}
            className="absolute top-21 -ml-px h-6 w-0.75 rounded-sm bg-grafico-traco ring-1 ring-grafico-contorno transition-[left] duration-elemento ease-saida"
            style={{ left: `${pos[chave]}%` }}
          />
        ))}
        <div
          className="absolute top-20.5 -ml-3.5 size-7 rounded-full border-4 border-superficie bg-grafico-ponto shadow-flutuante transition-[left] duration-elemento ease-saida"
          style={{ left: `${pos.p50}%` }}
        />
        {ROTULOS.filter(([chave]) => cabem[chave]).map(([chave, rotulo]) => (
          <div
            key={chave}
            className="absolute top-30 hidden -translate-x-1/2 text-center whitespace-nowrap transition-[left] duration-elemento ease-saida sm:block"
            style={{ left: `${pos[chave]}%` }}
          >
            <Rotulo texto={rotulo} valor={faixa[chave]} />
          </div>
        ))}
        {salario !== null && pos.salario !== null && (
          <>
            <div
              className={`absolute top-0 rounded-pilula bg-acao px-3 py-1.5 text-sm font-bold whitespace-nowrap text-texto-sobre-acao ${DESLOCAMENTO[ancoraDaEtiqueta(pos.salario)]}`}
              style={{ left: `${pos.salario}%` }}
            >
              Você · {formatarReais(salario)}
            </div>
            <svg
              width="16"
              height="50"
              viewBox="0 0 16 50"
              className="absolute top-9 -ml-2 text-acao-texto"
              style={{ left: `${pos.salario}%` }}
            >
              <path d="M8 0V40" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="M1 36L8 50L15 36Z" fill="currentColor" />
            </svg>
          </>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2 text-center sm:hidden">
        {ROTULOS.map(([chave, rotulo]) => (
          <div key={chave}>
            <Rotulo texto={rotulo} valor={faixa[chave]} />
          </div>
        ))}
      </div>
    </div>
  );
}
