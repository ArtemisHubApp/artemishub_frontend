import type { Ref } from 'react';
import { Aviso } from './Aviso';
import { Botao } from './Botao';

interface PropsDaFalha {
  mensagem: string;
  aoTentar: () => void;
  rotulo?: string;
  carregando?: boolean;
  desabilitado?: boolean;
  /** Para levar o foco ao aviso por programa. */
  ref?: Ref<HTMLParagraphElement>;
}

/** Algo não carregou: diz o quê e oferece tentar de novo. */
export function FalhaDeConexao({ mensagem, aoTentar, rotulo = 'Tentar de novo', carregando, desabilitado, ref }: PropsDaFalha) {
  return (
    <div className="flex flex-col items-start gap-3">
      <Aviso variante="erro" ref={ref}>
        {mensagem}
      </Aviso>
      <Botao variante="contorno" carregando={carregando} disabled={desabilitado} onClick={aoTentar}>
        {rotulo}
      </Botao>
    </div>
  );
}
