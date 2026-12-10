import { useId, useState, type ReactNode } from 'react';
import { Icone } from './Icone';

export interface ItemDoCarrossel {
  chave: string;
  titulo: string;
  conteudo: ReactNode;
}

interface PropsDoCarrossel {
  rotulo: string;
  /** Mostra o rótulo no topo e nomeia a região por ele (`aria-labelledby`), em vez de só `aria-label`. */
  rotuloVisivel?: boolean;
  itens: ItemDoCarrossel[];
}

const CONTROLE =
  'inline-flex items-center justify-center rounded-pilula text-texto-sobre-acao outline-texto-sobre-acao ' +
  'motion-safe:transition-colors enabled:hover:bg-texto-sobre-acao/15';

/**
 * Um destaque por vez, sem troca automática. Os controles ficam fora da região viva e do grupo que é
 * remontado a cada troca, então o foco continua no botão clicado, e não mudam de altura entre um destaque e
 * outro. Pensado para fundo `marca`.
 */
export function Carrossel({ rotulo, rotuloVisivel = false, itens }: PropsDoCarrossel) {
  const idDoRotulo = useId();
  const [indice, setIndice] = useState(0);
  const total = itens.length;
  const item = itens[indice];
  const ir = (destino: number) => setIndice((destino + total) % total);

  if (!item) return null;
  return (
    <section
      aria-roledescription="carrossel"
      aria-label={rotuloVisivel ? undefined : rotulo}
      aria-labelledby={rotuloVisivel ? idDoRotulo : undefined}
      className="flex flex-1 flex-col gap-8 text-texto-sobre-acao"
    >
      {rotuloVisivel && (
        <p id={idDoRotulo} className="text-[0.8125rem] font-extrabold tracking-[0.12em] text-texto-sobre-marca-suave uppercase">
          {rotulo}
        </p>
      )}
      {/* Todos na mesma célula da grade: a altura é a do maior destaque, então os controles não mudam de lugar
          a cada troca. Os outros ficam invisíveis, fora da leitura e do Tab; só o atual está na região viva. */}
      <div className="grid flex-1">
        {itens.map((outro, posicao) =>
          posicao === indice ? null : (
            <div key={outro.chave} aria-hidden="true" inert className="invisible col-start-1 row-start-1 flex flex-col">
              {outro.conteudo}
            </div>
          ),
        )}
        <div aria-live="polite" className="col-start-1 row-start-1 flex flex-col">
          <div
            key={item.chave}
            role="group"
            aria-roledescription="destaque"
            aria-label={`${indice + 1} de ${total}: ${item.titulo}`}
            className="flex flex-1 flex-col motion-safe:animate-[entrar_var(--duracao-elemento)_var(--ease-saida)_both]"
          >
            {item.conteudo}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div role="group" aria-label="Escolher destaque" className="flex flex-wrap">
          {itens.map((outro, posicao) => (
            <button
              key={outro.chave}
              type="button"
              onClick={() => ir(posicao)}
              aria-label={`Mostrar destaque ${posicao + 1}: ${outro.titulo}`}
              aria-current={posicao === indice ? 'true' : undefined}
              className={`${CONTROLE} size-11`}
            >
              <span
                aria-hidden="true"
                className={`h-2.5 rounded-pilula border border-texto-sobre-acao ${posicao === indice ? 'w-7 bg-texto-sobre-acao' : 'w-2.5'}`}
              />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-2 text-[0.9375rem] font-bold whitespace-nowrap text-texto-sobre-marca-suave">{`${indice + 1} de ${total}`}</span>
          <button
            type="button"
            onClick={() => ir(indice - 1)}
            aria-label="Destaque anterior"
            className={`${CONTROLE} size-12 border-[1.5px] border-texto-sobre-acao/50`}
          >
            <span aria-hidden="true" className="flex rotate-180">
              <Icone nome="seta" tamanho={20} />
            </span>
          </button>
          <button
            type="button"
            onClick={() => ir(indice + 1)}
            aria-label="Próximo destaque"
            className={`${CONTROLE} size-12 border-[1.5px] border-texto-sobre-acao/50`}
          >
            <Icone nome="seta" tamanho={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
