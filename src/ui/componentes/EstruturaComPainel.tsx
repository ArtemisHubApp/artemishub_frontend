import type { ReactNode } from 'react';
import { BotaoDoTema } from './BotaoDoTema';
import { Marca } from './Marca';

interface PropsDaEstruturaComPainel {
  /** O principal: vem primeiro na leitura e fica à esquerda, centrado na altura. */
  children: ReactNode;
  /** O que fica no `aside` à direita, sobre o fundo marca. */
  painel: ReactNode;
  /** Linha no pé da coluna principal (ex.: o Aviso de Privacidade). */
  rodape?: ReactNode;
}

/**
 * Moldura de duas colunas das telas públicas com painel (Entrar, no computador; quadro 21): a marca no topo à
 * esquerda, o principal centrado e o rodapé no pé. Não troca de layout sozinha: abaixo de `lg` quem usa devolve a
 * `EstruturaPublica`, sem painel.
 */
export function EstruturaComPainel({ children, painel, rodape }: PropsDaEstruturaComPainel) {
  return (
    <div className="flex w-full flex-1">
      <main
        id="conteudo"
        tabIndex={-1}
        className="flex min-w-0 flex-[1_1_440px] flex-col gap-10 px-12 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] outline-none"
      >
        <div className="flex items-center justify-between gap-4">
          <Marca />
          <BotaoDoTema />
        </div>
        <div className="flex flex-1 items-center">
          <div className="mx-auto w-full max-w-100">{children}</div>
        </div>
        {rodape}
      </main>
      <aside className="m-5 flex min-w-0 flex-[1_1_560px] flex-col rounded-[2rem] bg-marca-escura p-12 text-texto-sobre-acao">
        {painel}
      </aside>
    </div>
  );
}
