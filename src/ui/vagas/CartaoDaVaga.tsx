import { useId } from 'react';
import type { FaixaDoCargo } from '../../aplicacao/mercado/useFaixasDosCargos';
import { urlSegura } from '../../dominio/links';
import { diaCurto, local, prazo, rotuloDoModelo, rotuloDoNivel, type Oportunidade } from '../../dominio/oportunidades';
import { BotaoSalvar } from '../componentes/BotaoSalvar';
import { EtiquetaDoPrazo } from '../componentes/EtiquetaDoPrazo';
import { Icone } from '../componentes/Icone';
import { FaixaDaVaga } from './FaixaDaVaga';

interface Props {
  vaga: Oportunidade;
  agora: Date;
  /** O estado da faixa da RAIS: o da vaga ou, se ela não tiver, o do perfil. */
  ufDaFaixa: string;
  faixa: FaixaDoCargo | undefined;
  aoSalvar: () => void;
}

const ETIQUETA = 'rounded-pilula px-2.5 py-1 text-sm font-bold';

/** Uma vaga: etiquetas, cargo, empresa, fonte, a faixa da RAIS, o prazo, salvar e candidatar-se no site. */
export function CartaoDaVaga({ vaga, agora, ufDaFaixa, faixa, aoSalvar }: Props) {
  const idDoCargo = useId();
  const endereco = urlSegura(vaga.url);
  return (
    <article
      aria-labelledby={idDoCargo}
      className="flex flex-wrap gap-x-8 gap-y-5 rounded-cartao bg-superficie p-5 shadow-cartao sm:px-7 sm:py-6"
    >
      <div className="flex min-w-0 flex-[1_1_26rem] flex-col gap-2.5">
        <ul className="flex flex-wrap gap-2" aria-label="Etiquetas">
          {vaga.afirmativa && <li className={`${ETIQUETA} bg-superficie-suave text-acao`}>Afirmativa para mulheres</li>}
          {vaga.nivel && <li className={`${ETIQUETA} bg-fundo text-marca`}>{rotuloDoNivel(vaga.nivel)}</li>}
          {vaga.modelo && <li className={`${ETIQUETA} bg-fundo text-marca`}>{rotuloDoModelo(vaga.modelo)}</li>}
        </ul>
        <h2 id={idDoCargo} className="font-titulo text-2xl leading-tight break-words text-marca">
          {vaga.titulo}
        </h2>
        <p className="break-words">
          {vaga.organizacao} · {local(vaga)}
        </p>
        <p className="text-sm text-texto-suave">
          Fonte: {vaga.fonte} · vista em {diaCurto(vaga.vistaEm)}
        </p>
      </div>
      <FaixaDaVaga cargo={vaga.titulo} cbo={vaga.cbo} uf={ufDaFaixa} faixa={faixa} />
      <div className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-3 border-t border-borda pt-4">
        <EtiquetaDoPrazo prazo={prazo(vaga, agora)} />
        {/* Salvar e candidatar andam juntos: se faltar espaço, descem lado a lado. */}
        <div className="ml-auto flex items-center gap-2">
          <BotaoSalvar salvo={vaga.salva} nome={`a vaga ${vaga.titulo}`} aoClicar={aoSalvar} />
          {endereco && (
            <a
              href={endereco.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-pilula bg-acao px-3 font-bold text-texto-sobre-acao hover:bg-marca sm:px-5"
            >
              <span className="sr-only sm:not-sr-only">Candidatar-se no site</span>
              <span className="sr-only"> (abre em nova aba)</span>
              <Icone nome="externo" tamanho={16} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
