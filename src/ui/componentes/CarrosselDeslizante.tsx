import { useState, type UIEvent } from 'react';
import type { ItemDoCarrossel } from './Carrossel';

interface PropsDoCarrosselDeslizante {
  rotulo: string;
  itens: ItemDoCarrossel[];
}

/** Distância de um item ao próximo (largura mais vão); sem dois itens medidos, a largura do trilho. */
function passoDoTrilho(trilho: HTMLElement): number {
  const [primeiro, segundo] = Array.from(trilho.children) as HTMLElement[];
  const entreItens = primeiro && segundo ? segundo.offsetLeft - primeiro.offsetLeft : 0;
  return entreItens > 0 ? entreItens : trilho.clientWidth;
}

/** Item da vez a partir da rolagem; sem layout (passo 0) fica no primeiro. */
function indiceDaRolagem(trilho: HTMLElement, total: number): number {
  const passo = passoDoTrilho(trilho);
  if (passo <= 0) return 0;
  return Math.max(0, Math.min(total - 1, Math.round(trilho.scrollLeft / passo)));
}

/**
 * Destaques lado a lado, para deslizar no celular. O trilho é focável (a rolagem por teclado funciona), os
 * pontos só indicam e o contador acompanha a rolagem sem ser região viva: anunciar a cada passo seria ruído.
 */
export function CarrosselDeslizante({ rotulo, itens }: PropsDoCarrosselDeslizante) {
  const [indice, setIndice] = useState(0);
  const total = itens.length;

  return (
    <section aria-roledescription="carrossel" aria-label={rotulo} className="flex flex-col gap-3">
      <ul
        tabIndex={0}
        aria-label="Destaques. Deslize para o lado para ver os outros."
        onScroll={(evento: UIEvent<HTMLUListElement>) => setIndice(indiceDaRolagem(evento.currentTarget, total))}
        className="flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {itens.map((item, posicao) => (
          <li key={item.chave} className="w-[min(20.625rem,calc(100%-1rem))] shrink-0 snap-start">
            <div
              role="group"
              aria-roledescription="destaque"
              aria-label={`${posicao + 1} de ${total}: ${item.titulo}`}
              className="h-full"
            >
              {item.conteudo}
            </div>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between px-5">
        <div aria-hidden="true" data-pontos className="flex items-center gap-2">
          {itens.map((item, posicao) => (
            <span
              key={item.chave}
              className={`h-2 rounded-pilula ${posicao === indice ? 'w-6 bg-marca' : 'w-2 bg-destaque'}`}
            />
          ))}
        </div>
        <span className="text-sm font-bold text-texto-suave">{`${indice + 1} de ${total}`}</span>
      </div>
    </section>
  );
}
