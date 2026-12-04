import { useId, useRef } from 'react';
import { urlSegura } from '../../dominio/links';
import { prazo, rotuloDoTipo, type Oportunidade } from '../../dominio/oportunidades';
import { BotaoDeIcone } from '../componentes/BotaoDeIcone';
import { BotaoDoSite } from '../componentes/BotaoDoSite';
import { EtiquetaDoPrazo } from '../componentes/EtiquetaDoPrazo';

interface Props {
  oportunidades: readonly Oportunidade[];
  agora: Date;
  /** No computador, setas que rolam o carrossel; no celular, ela rola com o dedo. */
  comSetas: boolean;
}

/** Os fundos dos cards alternam, para o carrossel não virar uma faixa só. */
const FUNDOS = ['bg-superficie-suave', 'bg-superficie', 'bg-destaque'];

/** Quanto uma seta rola: um card e o espaço até o próximo. */
const PASSO_PX = 440;

/** "Não deixe passar": carrossel do que fecha em até 14 dias, com o prazo e o atalho para o site. */
export function InscricoesFechando({ oportunidades, agora, comSetas }: Props) {
  const idDoTitulo = useId();
  const trilho = useRef<HTMLUListElement>(null);

  function rolar(sentido: 1 | -1) {
    // A rolagem suave vem do CSS (scroll-smooth), que o estilo global desliga com movimento reduzido.
    trilho.current?.scrollBy({ left: sentido * PASSO_PX });
  }

  return (
    <section aria-labelledby={idDoTitulo} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-bold tracking-[0.08em] text-acao uppercase">Não deixe passar</p>
          <h2 id={idDoTitulo} className="font-titulo text-3xl leading-tight text-marca sm:text-4xl">
            Inscrições fechando
          </h2>
        </div>
        {comSetas && (
          <div className="flex gap-2.5">
            <BotaoDeIcone rotulo="Anteriores" icone="voltar" variante="contorno" onClick={() => rolar(-1)} />
            <BotaoDeIcone rotulo="Próximas" icone="seta" variante="contorno" onClick={() => rolar(1)} />
          </div>
        )}
      </div>
      {/* A margem negativa leva o trilho até a borda da tela; o recuo interno é o mesmo da página (px-seguro). */}
      <ul
        ref={trilho}
        className="-mx-4 flex scroll-smooth snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pt-1 pb-6 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:gap-5 sm:px-8"
      >
        {oportunidades.map((o, indice) => {
          const endereco = urlSegura(o.url);
          return (
            <li
              key={o.id}
              className={`flex min-h-60 flex-[0_0_min(26.25rem,80%)] snap-start flex-col gap-3.5 rounded-cartao p-5 text-marca shadow-cartao sm:p-7 ${FUNDOS[indice % FUNDOS.length]}`}
            >
              <EtiquetaDoPrazo prazo={prazo(o, agora)} sobreCor />
              <span className="text-sm font-bold tracking-[0.08em] text-acao uppercase">{rotuloDoTipo(o.tipo)}</span>
              <h3 className="font-titulo text-2xl leading-tight break-words sm:text-3xl">{o.titulo}</h3>
              <div className="mt-auto flex items-center justify-between gap-3">
                <span className="text-texto">{o.organizacao}</span>
                {endereco && <BotaoDoSite url={endereco} rotulo="Ver no site" complemento={o.titulo} forma="redondo" />}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
