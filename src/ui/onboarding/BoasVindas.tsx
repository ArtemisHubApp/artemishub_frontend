import { useTema } from '../../aplicacao/tema/TemaProvider';
import { Botao } from '../componentes/Botao';
import { Icone } from '../componentes/Icone';

interface PropsDasBoasVindas {
  nome: string;
  aoComecar: () => void;
  aoDeixarParaDepois: () => void;
}

export function BoasVindas({ nome, aoComecar, aoDeixarParaDepois }: PropsDasBoasVindas) {
  const { tema } = useTema();
  const emblema = tema === 'escuro' ? 'emblema-grande-escuro.png' : 'emblema-grande.png';
  return (
    <section className="grid animate-[entrar_var(--duracao-elemento)_var(--ease-saida)_both] items-center gap-10 py-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:py-16">
      <div className="flex min-w-0 flex-col gap-6">
        <p className="text-sm font-bold tracking-widest text-acao-texto uppercase">Boas-vindas à Artemis</p>
        <h1
          tabIndex={-1}
          className="font-titulo text-6xl leading-none font-normal break-words text-titulo outline-none lg:text-8xl"
        >
          Oi, {nome}.
        </h1>
        <p className="max-w-prose text-lg leading-relaxed text-texto">
          Para te ajudar a acertar o primeiro alvo, preciso entender onde você está hoje. Assim, a gente ajusta o
          caminho ao seu ritmo desde o início.
        </p>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-texto-suave">
          <li>6 perguntas</li>
          <li aria-hidden="true">·</li>
          <li>cerca de 2 minutos</li>
          <li aria-hidden="true">·</li>
          <li>pule o que quiser</li>
        </ul>
        <div className="flex flex-wrap items-center gap-4">
          <Botao onClick={aoComecar}>
            Começar
            <Icone nome="seta" tamanho={18} />
          </Botao>
          <button type="button" onClick={aoDeixarParaDepois} className="min-h-11 px-2 font-bold text-marca underline">
            Agora não
          </button>
        </div>
      </div>
      <div aria-hidden="true" className="hidden justify-center lg:flex">
        <div className="relative aspect-square w-full max-w-100">
          {/* Só o anel pontilhado gira; o emblema fica parado. Sem movimento para quem pede menos. */}
          <svg
            viewBox="0 0 400 400"
            className="absolute inset-0 size-full motion-safe:animate-[girar_60s_linear_infinite]"
          >
            <circle
              cx="200"
              cy="200"
              r="196"
              fill="none"
              stroke="var(--color-destaque)"
              strokeWidth="2"
              strokeDasharray="2 10"
            />
          </svg>
          <div className="absolute inset-[12.5%] rounded-full bg-superficie-suave" />
          <div className="absolute inset-[24%] rounded-full border-2 border-destaque" />
          <img
            src={`${import.meta.env.BASE_URL}marca/${emblema}`}
            alt=""
            className="absolute inset-1/4 size-1/2"
          />
        </div>
      </div>
    </section>
  );
}
