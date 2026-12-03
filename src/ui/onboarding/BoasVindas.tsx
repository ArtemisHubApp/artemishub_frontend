import { Botao } from '../componentes/Botao';

interface PropsDasBoasVindas {
  nome: string;
  aoComecar: () => void;
  aoDeixarParaDepois: () => void;
}

export function BoasVindas({ nome, aoComecar, aoDeixarParaDepois }: PropsDasBoasVindas) {
  return (
    <section className="grid animate-[entrar_var(--duracao-elemento)_var(--ease-saida)_both] items-center gap-10 py-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:py-16">
      <div className="flex min-w-0 flex-col gap-6">
        <p className="text-xs font-bold tracking-widest text-acao uppercase">Bem-vinda à Artemis</p>
        <h1
          tabIndex={-1}
          className="font-titulo text-6xl leading-none font-normal break-words text-acao outline-none lg:text-8xl"
        >
          Oi, {nome}.
        </h1>
        <p className="max-w-prose text-lg leading-relaxed text-texto">
          Antes do primeiro alvo, quero entender de onde você parte. Assim as recomendações falam da sua trajetória, não
          de uma média.
        </p>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-texto-suave">
          <li>6 perguntas</li>
          <li aria-hidden="true">·</li>
          <li>uns 2 minutos</li>
          <li aria-hidden="true">·</li>
          <li>pule o que quiser</li>
        </ul>
        <div className="flex flex-wrap items-center gap-4">
          <Botao onClick={aoComecar}>Começar</Botao>
          <button type="button" onClick={aoDeixarParaDepois} className="min-h-11 px-2 font-bold text-marca">
            Agora não
          </button>
        </div>
      </div>
      <div aria-hidden="true" className="hidden justify-center lg:flex">
        <div className="grid size-80 place-items-center rounded-full bg-superficie-suave">
          <div className="size-52 rounded-full border-2 border-destaque" />
        </div>
      </div>
    </section>
  );
}
