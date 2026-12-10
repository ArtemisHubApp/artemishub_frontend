import { Link } from 'react-router';
import { TEXTOS_DOS_ALVOS } from '../../dominio/alvos';
import type { Alvo } from '../../dominio/perfil';
import { aoAlternar, contagem, etapaAtual, type EstadoDaEtapa } from '../../dominio/plano';
import { Botao } from '../componentes/Botao';
import { SobretituloDoBloco } from './SobretituloDoBloco';

interface Props {
  alvo: Alvo;
  estados: readonly EstadoDaEtapa[];
  aoAbrirEtapa: (indice: number) => void;
  aoMudar: (indice: number, estado: EstadoDaEtapa) => void;
}

function Circulo({ numero, estado, atual }: { numero: number; estado: EstadoDaEtapa; atual: boolean }) {
  if (estado === 'concluida') {
    return (
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-pilula bg-destaque text-marca"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`flex size-10 shrink-0 items-center justify-center rounded-pilula border-2 font-bold ${
        atual ? 'border-acao-texto text-acao-texto' : 'border-borda-campo text-texto-suave'
      }`}
    >
      {numero}
    </span>
  );
}

/** Cartão com as três etapas do alvo: a atual é a primeira não concluída. */
export function Roadmap({ alvo, estados, aoAbrirEtapa, aoMudar }: Props) {
  const textos = TEXTOS_DOS_ALVOS[alvo];
  const atual = etapaAtual(estados);
  return (
    <section className="flex w-full flex-col gap-4 rounded-cartao border border-borda bg-superficie p-5 shadow-cartao ring-1 ring-inset ring-borda-peca sm:p-8">
      <div className="flex flex-col gap-2">
        <SobretituloDoBloco texto="Roadmap de carreira" />
        <h2 className="font-titulo text-3xl leading-tight text-titulo-marca">{textos.roadmap}</h2>
        <p className="text-texto-suave">{contagem(estados)}</p>
      </div>
      <ol aria-label="Etapas do roadmap" className="flex flex-col gap-3">
        {textos.etapas.map((etapa, i) => {
          const estado = estados[i] ?? 'nao_iniciada';
          const concluida = estado === 'concluida';
          return (
            <li key={etapa.titulo} className="flex flex-wrap items-start gap-4 rounded-campo border border-borda p-4">
              <Circulo numero={i + 1} estado={estado} atual={i === atual} />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className={`font-bold text-marca ${concluida ? 'line-through' : ''}`}>{etapa.titulo}</span>
                  {estado === 'em_andamento' && (
                    <span className="rounded-pilula bg-superficie-suave px-2.5 py-1 text-xs font-extrabold text-marca">
                      Em andamento
                    </span>
                  )}
                </p>
                <p className="text-texto-suave">{concluida ? 'Concluído' : etapa.descricao}</p>
                {i === atual && (
                  <Link
                    to={etapa.destino}
                    onClick={() => aoAbrirEtapa(i)}
                    className="mt-1 inline-flex min-h-11 w-fit items-center font-bold text-acao-texto underline underline-offset-4"
                  >
                    {etapa.acao}
                  </Link>
                )}
              </div>
              <Botao
                variante={concluida ? 'contorno' : 'suave'}
                aria-label={`${concluida ? 'Desfazer' : 'Concluí'}: ${etapa.titulo}`}
                onClick={() => aoMudar(i, aoAlternar(estado))}
              >
                {concluida ? 'Desfazer' : 'Concluí'}
              </Botao>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
