import type { Ref } from 'react';
import { Botao, BotaoLink } from '../componentes/Botao';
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
 * A tela de boas-vindas do celular. O título, a frase e o carrossel formam um bloco centralizado na altura livre
 * entre a marca e os botões (40 px da marca: os 32 px do vão da moldura mais `pt-2`; 28 px entre a frase e o
 * carrossel). Os botões ficam no rodapé.
 */
export function BoasVindas({ aoEntrar, botaoRef }: PropsDasBoasVindas) {
  return (
    <div className="flex w-full flex-1 flex-col gap-8">
      <div className="flex flex-1 flex-col justify-center gap-7 pt-2">
        <TituloDeSecao titulo={TITULO_DE_ENTRAR} descricao={FRASE_DE_ENTRAR} />
        <PainelDeDestaques compacto />
      </div>
      <div className="flex flex-col gap-3">
        <BotaoLink para={CAMINHO_DE_CRIAR_CONTA}>Criar conta</BotaoLink>
        <Botao ref={botaoRef} variante="contorno" onClick={aoEntrar}>
          Já tenho conta
        </Botao>
      </div>
    </div>
  );
}
