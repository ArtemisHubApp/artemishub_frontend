import type { ReactNode } from 'react';
import type { Pergunta } from '../../dominio/perfil';
import { Botao } from '../componentes/Botao';
import { BarraDaFlecha } from '../componentes/BarraDaFlecha';
import { PorQuePerguntamos } from './PorQuePerguntamos';

interface PropsDoPasso {
  pergunta: Pergunta;
  acertou: boolean;
  rotuloDoBotao: string;
  carregando: boolean;
  aoContinuar: () => void;
  aoVoltar: () => void;
  /** Mensagem de erro e "Tentar de novo", entre as opções e os botões. */
  falha?: ReactNode;
  children: ReactNode;
}

/** Uma pergunta: número decorativo, a pergunta como h1, o porquê, as opções e o rodapé fixo. */
export function PassoDaPergunta({
  pergunta,
  acertou,
  rotuloDoBotao,
  carregando,
  aoContinuar,
  aoVoltar,
  falha,
  children,
}: PropsDoPasso) {
  return (
    <section className="flex flex-col gap-6">
      <BarraDaFlecha atual={pergunta.numero} total={6} acertou={acertou} />
      <div className="grid animate-[entrar_var(--duracao-elemento)_var(--ease-saida)_both] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:gap-16">
        <div className="flex min-w-0 flex-col gap-4">
          <span aria-hidden="true" className="font-titulo text-7xl leading-none text-destaque lg:text-[11rem]">
            {String(pergunta.numero).padStart(2, '0')}
          </span>
          <p className="text-xs font-bold tracking-widest text-acao uppercase">{pergunta.sobretitulo}</p>
          <h1
            tabIndex={-1}
            className="font-titulo text-3xl leading-tight font-normal break-words hyphens-auto text-marca outline-none sm:text-4xl lg:text-5xl"
          >
            {pergunta.titulo}
          </h1>
          <PorQuePerguntamos texto={pergunta.porque} />
        </div>
        <div className="flex min-w-0 flex-col gap-4">{children}</div>
      </div>
      {falha}
      <div className="rodape-do-onboarding -mx-4 flex flex-wrap items-center justify-between gap-3 bg-fundo px-4 pt-3 lg:mx-0 lg:justify-end lg:px-0">
        <Botao variante="suave" onClick={aoVoltar}>
          Voltar
        </Botao>
        <Botao onClick={aoContinuar} carregando={carregando}>
          {rotuloDoBotao}
        </Botao>
      </div>
    </section>
  );
}
