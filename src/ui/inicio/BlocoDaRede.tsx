import { Link } from 'react-router';
import { usePublicacaoDoTema } from '../../aplicacao/rede/usePublicacaoDoTema';
import { LINK_DO_CONVITE, TEXTOS_DOS_ALVOS, TITULO_DO_CONVITE } from '../../dominio/alvos';
import { iniciais } from '../../dominio/iniciais';
import type { Alvo } from '../../dominio/perfil';
import { rotuloDoTema, type Publicacao } from '../../dominio/rede';
import { SobretituloDoBloco } from './SobretituloDoBloco';

const plural = (n: number, singular: string, mais: string) => `${n} ${n === 1 ? singular : mais}`;

const LINK = 'inline-flex min-h-11 w-fit items-center font-bold text-acao-texto underline underline-offset-4';

function Cartao({ publicacao }: { publicacao: Publicacao }) {
  const { autora } = publicacao;
  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-pilula bg-superficie-suave font-titulo text-lg text-marca"
        >
          {[...iniciais(autora.apelido)][0]}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <strong className="text-texto">{autora.apelido}</strong>
          {autora.area && <span className="text-sm text-texto-suave">{autora.area}</span>}
        </span>
        <span className="rounded-pilula bg-superficie-suave px-2.5 py-1 text-xs font-extrabold text-marca">
          {rotuloDoTema(publicacao.tema)}
        </span>
      </figcaption>
      <blockquote className="leading-relaxed text-texto">{publicacao.texto}</blockquote>
      <p className="text-sm text-texto-suave">
        {plural(publicacao.curtidas, 'curtida', 'curtidas')} ·{' '}
        {plural(publicacao.comentarios, 'comentário', 'comentários')}
      </p>
    </figure>
  );
}

/** Só leitura: a publicação mais recente do tema do alvo, ou um convite a perguntar na Rede. */
export function BlocoDaRede({ alvo }: { alvo: Alvo }) {
  const { rede } = TEXTOS_DOS_ALVOS[alvo];
  const estado = usePublicacaoDoTema(rede.tema);
  const convite = estado.carga === 'convite';
  return (
    <section
      aria-labelledby="titulo-bloco-rede"
      aria-busy={estado.carga === 'carregando' || undefined}
      className="flex flex-col gap-3 rounded-cartao border border-borda bg-superficie p-5 shadow-cartao ring-1 ring-inset ring-borda-peca sm:p-6"
    >
      <SobretituloDoBloco texto="Rede Artemis" />
      <h2 id="titulo-bloco-rede" className="font-titulo text-3xl leading-tight text-titulo-marca">
        {convite ? TITULO_DO_CONVITE : rede.titulo}
      </h2>
      {estado.carga === 'carregando' && (
        <div aria-hidden="true" className="h-24 rounded-campo bg-superficie-suave motion-safe:animate-pulse" />
      )}
      {estado.carga === 'publicacao' && (
        <>
          <Cartao publicacao={estado.publicacao} />
          <Link to={rede.destino} className={LINK}>
            {rede.link}
          </Link>
        </>
      )}
      {convite && (
        <>
          <p className="leading-relaxed text-texto-suave">{rede.convite}</p>
          <Link to={rede.destino} className={LINK}>
            {LINK_DO_CONVITE}
          </Link>
        </>
      )}
    </section>
  );
}
