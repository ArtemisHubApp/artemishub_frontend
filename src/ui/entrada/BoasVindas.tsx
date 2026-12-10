import type { Ref } from 'react';
import { Botao, BotaoLink } from '../componentes/Botao';
import { BotaoDoTema } from '../componentes/BotaoDoTema';
import { Marca } from '../componentes/Marca';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { CAMINHO_DE_CRIAR_CONTA } from '../navegacao/caminhos';
import { PainelDeDestaques } from './PainelDeDestaques';
import { FRASE_DE_ENTRAR, TITULO_DE_ENTRAR } from './textos';

interface PropsDasBoasVindas {
  aoEntrar: () => void;
  /** Para devolver o foco a "Já tenho conta" quando ela volta do formulário. */
  botaoRef: Ref<HTMLButtonElement>;
}

/**
 * A tela de boas-vindas do celular (quadro 22), com moldura própria: a marca no topo à esquerda, o bloco do título,
 * da frase e do carrossel centrado na altura livre (28 px entre a frase e o carrossel) e os botões no rodapé. O
 * trilho do carrossel vai de borda a borda; o resto tem 20 px de margem.
 */
export function BoasVindas({ aoEntrar, botaoRef }: PropsDasBoasVindas) {
  return (
    <main
      id="conteudo"
      tabIndex={-1}
      className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] outline-none"
    >
      <div className="flex items-center justify-between gap-4 px-5">
        <Marca tamanho="media" />
        <BotaoDoTema />
      </div>
      <div className="my-auto flex flex-col gap-7">
        <div className="px-5">
          <TituloDeSecao titulo={TITULO_DE_ENTRAR} descricao={FRASE_DE_ENTRAR} tamanho="text-[2.125rem] leading-[1.05]" />
        </div>
        <PainelDeDestaques compacto />
      </div>
      <div className="flex flex-col gap-2.5 px-5">
        <BotaoLink para={CAMINHO_DE_CRIAR_CONTA}>Criar conta</BotaoLink>
        <Botao ref={botaoRef} variante="contorno" onClick={aoEntrar}>
          Já tenho conta
        </Botao>
      </div>
    </main>
  );
}
