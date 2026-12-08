import type { ReactNode } from 'react';
import { Marca } from './Marca';

interface PropsDaEstruturaComPainel {
  /** O principal: vem primeiro na leitura e fica à esquerda. */
  children: ReactNode;
  /** O que fica no `aside` à direita, sobre o fundo marca. */
  painel: ReactNode;
}

/**
 * Moldura de duas colunas das telas públicas com painel (Entrar, no computador). Não troca de layout
 * sozinha: abaixo de `lg` quem usa devolve a `EstruturaPublica`, sem painel.
 */
export function EstruturaComPainel({ children, painel }: PropsDaEstruturaComPainel) {
  return (
    <div className="flex w-full flex-1">
      <main
        id="conteudo"
        tabIndex={-1}
        className="flex w-1/2 flex-col justify-center gap-8 px-seguro pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] outline-none"
      >
        <div className="mx-auto flex w-full max-w-lg flex-col gap-8">
          <div className="flex justify-center">
            <Marca />
          </div>
          {children}
        </div>
      </main>
      <aside className="m-4 flex w-1/2 flex-col justify-center rounded-[2rem] bg-marca p-12 text-texto-sobre-acao">
        {painel}
      </aside>
    </div>
  );
}
