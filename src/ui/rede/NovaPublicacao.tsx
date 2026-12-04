import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ErroApi, ImagemRecusada } from '../../aplicacao/erros';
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
import { AreaDeTexto } from '../componentes/AreaDeTexto';
import { Botao } from '../componentes/Botao';
import { Campo } from '../componentes/Campo';
import { Icone } from '../componentes/Icone';

interface Props {
  apelido: string;
  area: string | null;
  /** O tema do filtro aberto na Rede, para ela não precisar escolher de novo; sem filtro de tema, nenhum. */
  temaInicial?: Tema | null;
  aoPublicar: (nova: Nova) => Promise<void>;
  aoCancelar: () => void;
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

/** A imagem recusada diz o motivo; um 422 sem imagem é o texto (vazio, só espaços invisíveis ou longo demais). */
function textoDaFalha(erro: unknown): string {
  if (erro instanceof ImagemRecusada) return TEXTO_DO_PROBLEMA[erro.motivo];
  if (erro instanceof ErroApi && erro.status === 422) return 'O texto não foi aceito. Confira se ele não ficou vazio ou longo demais.';
  return 'Não deu para publicar. Tente de novo.';
}

/**
 * Texto, tema (obrigatório) e uma imagem opcional; publicar espera a resposta. É sempre um diálogo: no celular,
 * uma folha que cobre a tela; no computador, um modal no centro com o feed ao fundo.
 */
export function NovaPublicacao({ apelido, area, temaInicial = null, aoPublicar, aoCancelar }: Props) {
  const [descartando, setDescartando] = useState(false);
  const [texto, setTexto] = useState('');
  const [tema, setTema] = useState<Tema | null>(temaInicial);
  const [imagem, setImagem] = useState<File | null>(null);
  const [previa, setPrevia] = useState<string | null>(null);
  const [descricao, setDescricao] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const [publicando, setPublicando] = useState(false);
  const campoDeTexto = useRef<HTMLTextAreaElement>(null);
  const seletor = useRef<HTMLInputElement>(null);

  useEffect(() => campoDeTexto.current?.focus(), []);
  // Com o diálogo aberto, a página de trás não rola.
  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = antes;
    };
  }, []);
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

  /** Esc e clique no fundo: com texto ou imagem, pergunta antes de jogar fora; o "Cancelar" é decisão dela. */
  function pedirParaFechar() {
    if (publicando) return;
    if (texto.trim() || imagem) setDescartando(true);
    else aoCancelar();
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
      setAviso(textoDaFalha(erro));
      setPublicando(false);
    }
  }

  const formulario = (
    <form
      onSubmit={publicar}
      aria-labelledby="titulo-nova-publicacao"
      noValidate
      className="fixed inset-x-0 top-8 bottom-0 z-30 flex flex-col rounded-t-cartao bg-superficie shadow-flutuante lg:inset-x-auto lg:top-1/2 lg:bottom-auto lg:left-1/2 lg:max-h-[90vh] lg:w-[40rem] lg:max-w-[calc(100%-2rem)] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-cartao"
    >
      <span aria-hidden="true" className="mx-auto mt-2.5 h-1 w-10 rounded-pilula bg-borda-acao lg:hidden" />
      <h2
        id="titulo-nova-publicacao"
        className="border-b border-borda px-5 pt-2 pb-3 font-titulo text-2xl text-marca lg:px-7 lg:pt-5"
      >
        Nova publicação
      </h2>
      <div className="flex flex-1 flex-col gap-4.5 overflow-y-auto px-5 py-4 lg:px-7">
        <AreaDeTexto
          ref={campoDeTexto}
          rotulo="O que você quer compartilhar?"
          value={texto}
          maxLength={TAMANHO_DA_PUBLICACAO}
          contador={`${texto.length} de ${TAMANHO_DA_PUBLICACAO} caracteres`}
          onChange={(evento) => setTexto(evento.target.value)}
        />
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
            <Campo
              rotulo="Descreva a imagem"
              dica="Opcional, para quem usa leitor de tela."
              value={descricao}
              maxLength={TAMANHO_DA_DESCRICAO}
              onChange={(evento) => setDescricao(evento.target.value)}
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
      {descartando && (
        <div
          role="alertdialog"
          aria-label="Descartar publicação"
          className="mx-5 mb-3 flex flex-wrap items-center gap-3 rounded-campo bg-superficie-suave px-4 py-3 lg:mx-7"
        >
          <p className="flex-[1_1_12rem] font-bold text-marca">Descartar esta publicação? O que você escreveu se perde.</p>
          <Botao onClick={aoCancelar}>Descartar</Botao>
          <Botao variante="contorno" onClick={() => setDescartando(false)}>
            Continuar escrevendo
          </Botao>
        </div>
      )}
      <div className="grid grid-cols-[2fr_3fr] gap-3 border-t border-borda px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] *:w-full lg:flex lg:justify-end lg:px-7 lg:pb-5 lg:*:w-auto">
        <Botao variante="contorno" disabled={publicando} onClick={aoCancelar}>
          Cancelar
        </Botao>
        <Botao type="submit" carregando={publicando}>
          Publicar
        </Botao>
      </div>
    </form>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-nova-publicacao"
      onKeyDown={(evento) => {
        if (evento.key === 'Escape') pedirParaFechar();
        if (evento.key === 'Tab') prenderFoco(evento);
      }}
    >
      <div aria-hidden="true" onClick={pedirParaFechar} className="fixed inset-0 z-30 bg-texto/45" />
      {formulario}
    </div>
  );
}
