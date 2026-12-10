import { useEffect, useRef, type ReactNode } from 'react';
import { prenderFoco } from '../navegacao/prenderFoco';
import { Botao } from './Botao';
import { BotaoDeIcone } from './BotaoDeIcone';

interface Props {
  /** O botão do rodapé, com o total da lista: "Ver 3 vagas". */
  rotuloDoBotao: string;
  aoLimpar: () => void;
  aoFechar: () => void;
  children: ReactNode;
}

/**
 * No celular, os filtros numa folha que cobre a tela, como a de Nova publicação: diálogo modal, Esc fecha, o foco
 * fica preso nela e a página de trás não rola. Cada mudança já vale para a lista; o botão do rodapé só fecha.
 */
export function FolhaDeFiltros({ rotuloDoBotao, aoLimpar, aoFechar, children }: Props) {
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
          <h2 id="titulo-dos-filtros" className="font-titulo text-2xl text-titulo-marca">
            Filtros
          </h2>
          <BotaoDeIcone ref={fechar} rotulo="Fechar filtros" icone="fechar" onClick={aoFechar} />
        </div>
        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-5">{children}</div>
        <div className="flex items-center justify-between gap-3 border-t border-borda px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={aoLimpar}
            className="min-h-11 px-1 font-bold text-acao-texto underline underline-offset-4"
          >
            Limpar
          </button>
          <Botao onClick={aoFechar}>{rotuloDoBotao}</Botao>
        </div>
      </div>
    </div>
  );
}
