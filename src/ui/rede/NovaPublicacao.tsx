import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ImagemRecusada } from '../../aplicacao/erros';
import type { NovaPublicacao as Nova } from '../../aplicacao/rede/PortaRede';
import {
  oQueFalta,
  problemaDaImagem,
  TAMANHO_DA_DESCRICAO,
  TAMANHO_DA_PUBLICACAO,
  TEMAS,
  TEXTO_DO_PROBLEMA,
  type Tema,
} from '../../dominio/rede';
import { Botao } from '../componentes/Botao';
import { Icone } from '../componentes/Icone';

interface Props {
  apelido: string;
  area: string | null;
  aoPublicar: (nova: Nova) => Promise<void>;
  aoCancelar: () => void;
  /** No celular: folha que cobre a tela, com Publicar preso embaixo; Esc cancela. */
  emFolha?: boolean;
}

const FOCAVEIS =
  'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/** A folha cobre a tela: o Tab dá a volta dentro dela, em vez de ir para a página escondida atrás. */
function prenderFoco(evento: KeyboardEvent<HTMLElement>) {
  const focaveis = Array.from(evento.currentTarget.querySelectorAll<HTMLElement>(FOCAVEIS));
  const primeiro = focaveis[0];
  const ultimo = focaveis[focaveis.length - 1];
  if (!primeiro || !ultimo) return;
  const destino = evento.shiftKey
    ? document.activeElement === primeiro && ultimo
    : document.activeElement === ultimo && primeiro;
  if (!destino) return;
  evento.preventDefault();
  destino.focus();
}

const CAMPO = 'w-full rounded-campo border border-borda-campo bg-fundo px-4 text-base text-texto';

/** Texto, tema (obrigatório) e uma imagem opcional; publicar espera a resposta. */
export function NovaPublicacao({ apelido, area, aoPublicar, aoCancelar, emFolha = false }: Props) {
  const [texto, setTexto] = useState('');
  const [tema, setTema] = useState<Tema | null>(null);
  const [imagem, setImagem] = useState<File | null>(null);
  const [previa, setPrevia] = useState<string | null>(null);
  const [descricao, setDescricao] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const [publicando, setPublicando] = useState(false);
  const campoDeTexto = useRef<HTMLTextAreaElement>(null);
  const seletor = useRef<HTMLInputElement>(null);

  useEffect(() => campoDeTexto.current?.focus(), []);
  // Com a folha aberta, a página de trás não rola.
  useEffect(() => {
    if (!emFolha) return;
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = antes;
    };
  }, [emFolha]);
  // A prévia é um endereço local: solto ao trocar de imagem e ao fechar.
  useEffect(() => {
    if (!previa) return;
    return () => URL.revokeObjectURL(previa);
  }, [previa]);

  function escolher(arquivo: File | undefined) {
    if (seletor.current) seletor.current.value = '';
    if (!arquivo) return;
    const problema = problemaDaImagem(arquivo);
    if (problema) {
      setAviso(TEXTO_DO_PROBLEMA[problema]);
      return;
    }
    setAviso(null);
    setImagem(arquivo);
    setPrevia(URL.createObjectURL(arquivo));
  }

  function remover() {
    setImagem(null);
    setPrevia(null);
    setDescricao('');
  }

  async function publicar(evento: FormEvent) {
    evento.preventDefault();
    const falta = oQueFalta(texto, tema);
    if (falta || !tema) {
      setAviso(falta);
      return;
    }
    setPublicando(true);
    setAviso(null);
    try {
      await aoPublicar({ texto: texto.trim(), tema, imagem, descricao });
    } catch (erro) {
      setAviso(
        erro instanceof ImagemRecusada ? TEXTO_DO_PROBLEMA[erro.motivo] : 'Não deu para publicar. Tente de novo.',
      );
      setPublicando(false);
    }
  }

  const formulario = (
    <form
      onSubmit={publicar}
      aria-labelledby="titulo-nova-publicacao"
      noValidate
      className={
        emFolha
          ? 'fixed inset-x-0 top-8 bottom-0 z-30 flex flex-col rounded-t-cartao bg-superficie shadow-flutuante'
          : 'flex flex-col gap-4.5 rounded-cartao bg-superficie p-5 shadow-cartao sm:p-7'
      }
    >
      {emFolha && <span aria-hidden="true" className="mx-auto mt-2.5 h-1 w-10 rounded-pilula bg-borda-acao" />}
      <h2
        id="titulo-nova-publicacao"
        className={`font-titulo text-2xl text-marca ${emFolha ? 'border-b border-borda px-5 pt-2 pb-3' : ''}`}
      >
        Nova publicação
      </h2>
      <div className={emFolha ? 'flex flex-1 flex-col gap-4.5 overflow-y-auto px-5 py-4' : 'contents'}>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="texto-da-publicacao" className="font-bold text-marca">
            O que você quer compartilhar?
          </label>
          <textarea
            id="texto-da-publicacao"
            ref={campoDeTexto}
            value={texto}
            maxLength={TAMANHO_DA_PUBLICACAO}
            rows={5}
            aria-describedby="conta-texto"
            onChange={(evento) => setTexto(evento.target.value)}
            className={`${CAMPO} py-3 leading-relaxed`}
          />
          <span id="conta-texto" className="self-end text-sm text-texto-suave">
            {texto.length} de {TAMANHO_DA_PUBLICACAO} caracteres
          </span>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-bold text-marca">
            Tema <span className="font-normal text-texto-suave">(obrigatório, é por ele que as outras filtram)</span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {TEMAS.map((t) => (
              <label
                key={t.codigo}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pilula border border-borda-acao px-4 font-bold text-marca has-checked:bg-superficie-suave"
              >
                <input
                  type="radio"
                  name="tema"
                  value={t.codigo}
                  checked={tema === t.codigo}
                  onChange={() => setTema(t.codigo)}
                  className="accent-marca"
                />
                {t.rotulo}
              </label>
            ))}
          </div>
        </fieldset>
        {!imagem ? (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="imagem-da-publicacao"
              className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-pilula border border-borda-acao px-4 font-bold text-acao focus-within:outline-2"
            >
              <Icone nome="imagem" />
              Adicionar imagem
            </label>
            <input
              id="imagem-da-publicacao"
              ref={seletor}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              aria-describedby="dica-da-imagem"
              onChange={(evento) => escolher(evento.target.files?.[0])}
              className="sr-only"
            />
            <p id="dica-da-imagem" className="text-sm text-texto-suave">
              Opcional. PNG, JPG ou WebP, até 5 MB. Apagamos a localização e outros dados escondidos na foto.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 rounded-campo bg-fundo p-4">
            {previa && <img src={previa} alt="" className="max-h-60 w-fit max-w-full rounded-campo object-contain" />}
            <div className="flex flex-wrap items-center gap-3">
              <span className="min-w-0 break-all text-texto-suave">{imagem.name}</span>
              <button type="button" onClick={remover} className="min-h-11 px-2 font-bold text-acao">
                Remover imagem
              </button>
            </div>
            <label htmlFor="descricao-da-imagem" className="font-bold text-marca">
              Descreva a imagem <span className="font-normal text-texto-suave">(para quem usa leitor de tela)</span>
            </label>
            <input
              id="descricao-da-imagem"
              type="text"
              value={descricao}
              maxLength={TAMANHO_DA_DESCRICAO}
              onChange={(evento) => setDescricao(evento.target.value)}
              className={`${CAMPO} min-h-11`}
            />
          </div>
        )}
        <p className="rounded-campo bg-superficie-suave px-4 py-3 text-sm leading-relaxed text-texto">
          Outras usuárias vão ver seu apelido ({apelido}){area ? ` e sua área (${area})` : ''}. Não cite nomes de
          colegas, empresa com salário nem dados pessoais, e confira se a imagem não mostra nomes, e-mails ou
          documentos.
        </p>
        <p role="status" className="font-bold text-acao empty:sr-only">
          {aviso}
        </p>
      </div>
      <div
        className={
          emFolha
            ? 'grid grid-cols-[2fr_3fr] gap-3 border-t border-borda px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] *:w-full'
            : 'flex flex-wrap items-center gap-3'
        }
      >
        {emFolha && (
          <Botao variante="contorno" disabled={publicando} onClick={aoCancelar}>
            Cancelar
          </Botao>
        )}
        <Botao type="submit" carregando={publicando}>
          Publicar
        </Botao>
        {!emFolha && (
          <Botao variante="contorno" disabled={publicando} onClick={aoCancelar}>
            Cancelar
          </Botao>
        )}
      </div>
    </form>
  );

  if (!emFolha) return formulario;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-nova-publicacao"
      onKeyDown={(evento) => {
        if (evento.key === 'Escape' && !publicando) aoCancelar();
        if (evento.key === 'Tab') prenderFoco(evento);
      }}
    >
      <div aria-hidden="true" className="fixed inset-0 z-30 bg-texto/45" />
      {formulario}
    </div>
  );
}
