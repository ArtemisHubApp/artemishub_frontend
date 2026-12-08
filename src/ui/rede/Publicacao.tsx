import { useState } from 'react';
import { quando, rotuloDoTema, textoAlternativo, type Publicacao as DadosDaPublicacao } from '../../dominio/rede';
import { Botao } from '../componentes/Botao';
import { BotaoDeIcone } from '../componentes/BotaoDeIcone';
import { Icone } from '../componentes/Icone';
import { Comentarios } from './Comentarios';

interface Props {
  publicacao: DadosDaPublicacao;
  aoCurtir: () => void;
  aoSalvar: () => void;
  aoExcluir: () => Promise<void>;
  aoMudarComentarios: (total: number) => void;
  aoSumir: () => void;
}

const ACAO =
  'inline-flex min-h-11 items-center gap-2 rounded-pilula px-3 font-bold text-marca hover:bg-superficie-suave';

/** Uma publicação: autora, tema, texto (sempre texto, nunca HTML), imagem e as ações. */
export function Publicacao({ publicacao: p, aoCurtir, aoSalvar, aoExcluir, aoMudarComentarios, aoSumir }: Props) {
  const [aberta, setAberta] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [falhouExcluir, setFalhouExcluir] = useState(false);
  const idDaAutora = `autora-${p.id}`;
  const { apelido } = p.autora;

  async function excluir() {
    setExcluindo(true);
    setFalhouExcluir(false);
    try {
      await aoExcluir();
    } catch {
      setFalhouExcluir(true);
      setExcluindo(false);
    }
  }

  return (
    <article
      aria-labelledby={idDaAutora}
      className="flex flex-col gap-4 rounded-cartao bg-superficie p-5 shadow-cartao sm:px-7 sm:py-6"
    >
      <header className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-pilula bg-destaque font-titulo text-xl text-marca"
        >
          {apelido.charAt(0).toUpperCase()}
        </span>
        <div className="flex min-w-0 flex-col">
          <span id={idDaAutora} className="font-bold break-words text-marca">
            {apelido}
          </span>
          <span className="text-sm text-texto-suave">
            {[p.autora.area, quando(p.criadaEm, new Date())].filter(Boolean).join(' · ')}
          </span>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <span className="rounded-pilula bg-superficie-suave px-3 py-1 text-sm font-bold text-marca">{rotuloDoTema(p.tema)}</span>
          {/* No topo, longe da lixeira dos comentários; parada enquanto a confirmação está aberta, para o tema não mudar de lugar. */}
          {p.minha && (
            <BotaoDeIcone rotulo="Excluir publicação" icone="lixeira" disabled={confirmando} onClick={() => setConfirmando(true)} />
          )}
        </div>
      </header>
      <p className="leading-relaxed break-words whitespace-pre-line">{p.texto}</p>
      {p.imagem && (
        <img
          src={p.imagem.url}
          alt={textoAlternativo(p.imagem.descricao, apelido)}
          loading="lazy"
          className="max-h-120 w-full rounded-campo bg-superficie-suave object-contain"
        />
      )}
      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          aria-pressed={p.curtida}
          aria-label={`${p.curtida ? 'Descurtir' : 'Curtir'} a publicação de ${apelido}, ${p.curtidas} curtidas`}
          onClick={aoCurtir}
          className={ACAO}
        >
          <span className={p.curtida ? 'text-acao' : undefined}>
            <Icone nome="coracao" preenchido={p.curtida} />
          </span>
          {p.curtidas}
        </button>
        <button
          type="button"
          aria-expanded={aberta}
          aria-label={`${p.comentarios} comentários na publicação de ${apelido}`}
          onClick={() => setAberta(!aberta)}
          className={ACAO}
        >
          <Icone nome="conversas" />
          {p.comentarios}
        </button>
        <button
          type="button"
          aria-pressed={p.salva}
          aria-label={`${p.salva ? 'Tirar das salvas' : 'Salvar'} a publicação de ${apelido}`}
          onClick={aoSalvar}
          className={ACAO}
        >
          <Icone nome="marcador" preenchido={p.salva} />
          {/* No celular fica só o ícone: o nome acessível vem do aria-label. */}
          <span className="hidden sm:inline">{p.salva ? 'Salva' : 'Salvar'}</span>
        </button>
      </div>
      {confirmando && (
        <div
          role="alertdialog"
          aria-label="Excluir publicação"
          className="flex flex-wrap items-center gap-3 rounded-campo bg-superficie-suave px-4 py-3"
        >
          <p className="flex-[1_1_14rem] font-bold text-marca">
            Excluir esta publicação? Ela e os comentários somem para todas.
          </p>
          <Botao carregando={excluindo} onClick={() => void excluir()}>
            Excluir
          </Botao>
          <Botao variante="contorno" disabled={excluindo} onClick={() => setConfirmando(false)}>
            Manter
          </Botao>
          {falhouExcluir && (
            <p role="alert" className="w-full font-bold text-acao">
              Não deu para excluir. Tente de novo.
            </p>
          )}
        </div>
      )}
      {aberta && (
        <Comentarios
          publicacaoId={p.id}
          apelidoDaAutora={apelido}
          aoMudarTotal={aoMudarComentarios}
          aoSumir={aoSumir}
        />
      )}
    </article>
  );
}
