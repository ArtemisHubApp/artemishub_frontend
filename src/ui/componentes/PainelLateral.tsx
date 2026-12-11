import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { BotaoDeIcone } from './BotaoDeIcone';

interface PropsDoPainel {
  titulo: string;
  rotuloDeFechar: string;
  aoFechar: () => void;
  children: ReactNode;
}

/**
 * Painel modal à direita (um `dialog` nativo, que prende o foco). Monte para abrir e desmonte para
 * fechar: o foco volta a quem o abriu.
 */
export function PainelLateral({ titulo, rotuloDeFechar, aoFechar, children }: PropsDoPainel) {
  const id = useId();
  const painel = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = painel.current;
    const anterior = document.activeElement;
    dialogo?.showModal();
    dialogo?.querySelector('button')?.focus();
    return () => {
      dialogo?.close();
      if (anterior instanceof HTMLElement) anterior.focus();
    };
  }, []);

  function aoTeclar(evento: KeyboardEvent) {
    if (evento.key !== 'Escape') return;
    evento.preventDefault();
    aoFechar();
  }

  return (
    <dialog
      ref={painel}
      aria-labelledby={id}
      onKeyDown={aoTeclar}
      // Fechado pelo navegador (gesto de voltar do Android, por exemplo).
      onClose={() => painel.current && !painel.current.open && aoFechar()}
      // Toque fora do conteúdo, no fundo escurecido.
      onClick={(evento) => evento.target === evento.currentTarget && aoFechar()}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(22rem,90vw)] max-w-none overflow-y-auto bg-superficie p-0 text-texto backdrop:bg-marca-escura/50"
    >
      <div className="flex min-h-full flex-col gap-4 pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id={id} className="font-titulo text-2xl text-titulo">
            {titulo}
          </h2>
          <BotaoDeIcone rotulo={rotuloDeFechar} icone="fechar" onClick={aoFechar} />
        </div>
        {children}
      </div>
    </dialog>
  );
}
