import { useId } from 'react';
import { urlSegura } from '../../dominio/links';
import {
  diaCurto,
  local,
  prazo,
  rotuloDoFormato,
  rotuloDoTipo,
  type Oportunidade,
  type TipoDeOportunidade,
} from '../../dominio/oportunidades';
import { BotaoDoSite } from '../componentes/BotaoDoSite';
import { BotaoSalvar } from '../componentes/BotaoSalvar';
import { EtiquetaDoPrazo } from '../componentes/EtiquetaDoPrazo';

interface Props {
  oportunidade: Oportunidade;
  agora: Date;
  aoSalvar: () => void;
}

/** A cor da faixa do topo diz o tipo, que também vem escrito. */
const FAIXA: Record<TipoDeOportunidade, string> = {
  vaga: 'bg-superficie-suave',
  curso: 'bg-superficie-suave',
  programa: 'bg-destaque',
  projeto: 'bg-fundo-alternativo',
  evento: 'bg-superficie-suave',
};

const ETIQUETA = 'rounded-pilula px-2.5 py-1 text-sm font-bold';

/** Um curso, programa, projeto ou evento: faixa com o tipo (e a data do evento), etiquetas, fonte, prazo e ações. */
export function CartaoDaOportunidade({ oportunidade: o, agora, aoSalvar }: Props) {
  const idDoTitulo = useId();
  const endereco = urlSegura(o.url);
  const presencial = o.formato !== 'online' && (o.cidade || o.uf);
  return (
    <article aria-labelledby={idDoTitulo} className={`flex flex-col rounded-cartao shadow-cartao ${FAIXA[o.tipo]}`}>
      <div className="flex min-h-16 items-center justify-between gap-3 px-5.5 py-4">
        <span className="text-sm font-bold text-marca">{rotuloDoTipo(o.tipo)}</span>
        {o.dataDoEvento && (
          <span className="rounded-pilula bg-superficie px-3 py-1.5 text-sm font-bold text-marca">
            <span aria-hidden="true">Dia {diaCurto(o.dataDoEvento)}</span>
            <span className="sr-only">Evento em {diaCurto(o.dataDoEvento)}</span>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 rounded-cartao bg-superficie p-5.5">
        <h3 id={idDoTitulo} className="font-titulo text-2xl leading-tight break-words text-marca">
          {o.titulo}
        </h3>
        <p className="break-words">
          {o.organizacao}
          {presencial && ` · ${local(o)}`}
        </p>
        <ul className="flex flex-wrap gap-1.5" aria-label="Etiquetas">
          {o.afirmativa && <li className={`${ETIQUETA} bg-superficie-suave text-acao`}>Afirmativa para mulheres</li>}
          {o.formato && <li className={`${ETIQUETA} bg-fundo text-marca`}>{rotuloDoFormato(o.formato)}</li>}
          <li className={`${ETIQUETA} bg-fundo text-marca`}>{o.gratuito ? 'Gratuito' : 'Pago'}</li>
        </ul>
        <p className="text-sm text-texto-suave">
          Fonte: {o.fonte} · vista em {diaCurto(o.vistaEm)}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-borda pt-3">
          <EtiquetaDoPrazo prazo={prazo(o, agora)} />
          <div className="ml-auto flex items-center gap-2">
            <BotaoSalvar salvo={o.salva} nome={o.titulo} aoClicar={aoSalvar} />
            {endereco && <BotaoDoSite url={endereco} rotulo="Ver no site" complemento={o.titulo} />}
          </div>
        </div>
      </div>
    </article>
  );
}
