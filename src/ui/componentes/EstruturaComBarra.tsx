import type { ReactNode } from 'react';
import { BotaoDoTema } from './BotaoDoTema';
import { Marca } from './Marca';

interface PropsDaEstruturaComBarra {
  /** A seta de voltar, à esquerda da barra: o primeiro item do Tab. */
  voltar: ReactNode;
  children: ReactNode;
  /** Linha presa no pé da tela (ex.: o Aviso de Privacidade de Entrar). */
  rodape?: ReactNode;
}

/**
 * Moldura dos formulários públicos no celular (quadros 22 e 24): a barra com a seta à esquerda, a marca pequena no
 * centro e o atalho do tema à direita, o formulário direto no fundo e o rodapé no pé. Abaixo de `lg`; no computador, a `EstruturaComPainel`.
 */
export function EstruturaComBarra({ voltar, children, rodape }: PropsDaEstruturaComBarra) {
  return (
    <main
      id="conteudo"
      tabIndex={-1}
      className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] outline-none"
    >
      <div className="-mx-3 grid grid-cols-[3rem_1fr_3rem] items-center">
        {voltar}
        <span className="justify-self-center">
          <Marca tamanho="pequena" />
        </span>
        <span className="justify-self-end">
          <BotaoDoTema />
        </span>
      </div>
      <div className="flex-1">{children}</div>
      {rodape}
    </main>
  );
}
