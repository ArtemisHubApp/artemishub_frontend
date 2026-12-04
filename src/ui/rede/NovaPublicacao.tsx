import { useEffect, useRef, useState, type FormEvent } from 'react';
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
}

const CAMPO = 'w-full rounded-campo border border-borda-campo bg-fundo px-4 text-base text-texto';

/** Texto, tema (obrigatório) e uma imagem opcional; publicar espera a resposta. */
export function NovaPublicacao({ apelido, area, aoPublicar, aoCancelar }: Props) {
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

  return (
    <form
      onSubmit={publicar}
      aria-labelledby="titulo-nova-publicacao"
      noValidate
      className="flex flex-col gap-4.5 rounded-cartao bg-superficie p-5 shadow-cartao sm:p-7"
    >
      <h2 id="titulo-nova-publicacao" className="font-titulo text-2xl text-marca">
        Nova publicação
      </h2>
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
        Outras usuárias vão ver seu apelido ({apelido}){area ? ` e sua área (${area})` : ''}. Não cite nomes de colegas,
        empresa com salário nem dados pessoais, e confira se a imagem não mostra nomes, e-mails ou documentos.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Botao type="submit" carregando={publicando}>
          Publicar
        </Botao>
        <Botao variante="contorno" disabled={publicando} onClick={aoCancelar}>
          Cancelar
        </Botao>
      </div>
      <p role="status" className="font-bold text-acao empty:sr-only">
        {aviso}
      </p>
    </form>
  );
}
