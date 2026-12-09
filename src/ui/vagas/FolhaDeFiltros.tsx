import { useEffect, useRef } from 'react';
import { MODELOS, NIVEIS, type ConsultaDeVagas, type Modelo, type Nivel } from '../../dominio/oportunidades';
import { Botao } from '../componentes/Botao';
import { BotaoDeIcone } from '../componentes/BotaoDeIcone';
import { Pilula } from '../componentes/Pilula';
import { Seletor } from '../componentes/Seletor';
import { prenderFoco } from '../navegacao/prenderFoco';
import { OPCOES_DE_ESTADO } from './opcoes';

interface Props {
  consulta: ConsultaDeVagas;
  /** Quantas vagas a lista tem com esses filtros; nulo enquanto carrega. */
  total: number | null;
  aoMudar: (mudanca: Partial<ConsultaDeVagas>) => void;
  aoLimpar: () => void;
  aoFechar: () => void;
}

const ESTADOS_DO_SELETOR = OPCOES_DE_ESTADO.map(({ valor, rotulo }) => ({ codigo: valor, rotulo }));

function alternar<T>(lista: readonly T[], valor: T): T[] {
  return lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];
}

/**
 * No celular, os filtros numa folha que cobre a tela, como a de Nova publicação: diálogo modal, Esc fecha, o foco
 * fica preso nela e a página de trás não rola. Cada mudança já vale para a lista; "Ver N vagas" só fecha.
 */
export function FolhaDeFiltros({ consulta, total, aoMudar, aoLimpar, aoFechar }: Props) {
  const fechar = useRef<HTMLButtonElement>(null);

  useEffect(() => fechar.current?.focus(), []);
  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = antes;
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-dos-filtros"
      onKeyDown={(evento) => {
        if (evento.key === 'Escape') aoFechar();
        if (evento.key === 'Tab') prenderFoco(evento);
      }}
    >
      <div aria-hidden="true" onClick={aoFechar} className="fixed inset-0 z-30 bg-texto/45" />
      <div className="fixed inset-x-0 top-8 bottom-0 z-30 flex flex-col rounded-t-cartao bg-superficie shadow-flutuante">
        <span aria-hidden="true" className="mx-auto mt-2.5 h-1 w-10 rounded-pilula bg-borda-acao" />
        <div className="flex items-center justify-between gap-3 border-b border-borda px-4 pt-1 pb-3">
          <h2 id="titulo-dos-filtros" className="font-titulo text-2xl text-marca">
            Filtros
          </h2>
          <BotaoDeIcone ref={fechar} rotulo="Fechar filtros" icone="fechar" onClick={aoFechar} />
        </div>
        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-5">
          <Seletor
            rotulo="Estado"
            opcoes={ESTADOS_DO_SELETOR}
            vazio="Todos os estados"
            value={consulta.uf ?? ''}
            onChange={(evento) => aoMudar({ uf: evento.target.value || undefined })}
          />
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5 font-bold text-marca">Modelo</legend>
            <div className="flex flex-wrap gap-2.5">
              {MODELOS.map(({ codigo, rotulo }) => (
                <Pilula
                  key={codigo}
                  ligada={consulta.modelos.includes(codigo)}
                  aoClicar={() => aoMudar({ modelos: alternar<Modelo>(consulta.modelos, codigo) })}
                >
                  {rotulo}
                </Pilula>
              ))}
            </div>
          </fieldset>
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5 font-bold text-marca">Nível</legend>
            <div className="flex flex-wrap gap-2.5">
              {NIVEIS.map(({ codigo, rotulo }) => (
                <Pilula
                  key={codigo}
                  ligada={consulta.niveis.includes(codigo)}
                  aoClicar={() => aoMudar({ niveis: alternar<Nivel>(consulta.niveis, codigo) })}
                >
                  {rotulo}
                </Pilula>
              ))}
            </div>
          </fieldset>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold text-marca">
            <input
              type="checkbox"
              checked={consulta.afirmativas}
              onChange={() => aoMudar({ afirmativas: !consulta.afirmativas })}
              className="size-5.5 accent-acao"
            />
            Só vagas afirmativas para mulheres
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold text-marca">
            <input
              type="checkbox"
              checked={consulta.salvas}
              onChange={() => aoMudar({ salvas: !consulta.salvas })}
              className="size-5.5 accent-acao"
            />
            Só as vagas que salvei
          </label>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-borda px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={aoLimpar}
            className="min-h-11 px-1 font-bold text-acao underline underline-offset-4"
          >
            Limpar
          </button>
          <Botao onClick={aoFechar}>
            {total === null ? 'Ver vagas' : `Ver ${total} ${total === 1 ? 'vaga' : 'vagas'}`}
          </Botao>
        </div>
      </div>
    </div>
  );
}
