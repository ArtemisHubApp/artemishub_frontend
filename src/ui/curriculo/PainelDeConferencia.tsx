import { useEffect, useId, useRef, useState } from 'react';
import {
  opcional, prepararParaGuardar, semRepetir, TEXTO_MAXIMO, textoInvalido, type CurriculoConferido, type Leitura,
} from '../../dominio/curriculo';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';

const CATEGORIAS = { nome: 'Nome', endereco: 'Endereço' } as Record<string, string>;

interface PropsDoPainel {
  leitura: Leitura;
  guardando: boolean;
  /** Não dá para guardar agora (a conversa ainda está sendo criada). */
  bloqueado?: boolean;
  falha?: string;
  aoGuardar: (curriculo: CurriculoConferido) => void;
  aoDescartar: () => void;
}

/** O texto lido, para ela corrigir antes de guardar: tela cheia no celular, janela no computador. */
export function PainelDeConferencia({ leitura, guardando, bloqueado, falha, aoGuardar, aoDescartar }: PropsDoPainel) {
  const id = useId();
  const painel = useRef<HTMLDialogElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const [texto, setTexto] = useState(leitura.texto);
  const trechos = semRepetir(leitura.trechos);
  const opcionais = trechos.filter(opcional);
  const sempre = trechos.filter((trecho) => !opcional(trecho));
  const [marcados, setMarcados] = useState(() => new Set(opcionais.map((trecho) => trecho.texto)));

  useEffect(() => {
    const dialogo = painel.current;
    dialogo?.showModal();
    // No título, para o teclado do celular não abrir sozinho.
    titulo.current?.focus();
    return () => dialogo?.close();
  }, []);

  function marcar(trecho: string, marcado: boolean) {
    const novos = new Set(marcados);
    if (marcado) novos.add(trecho);
    else novos.delete(trecho);
    setMarcados(novos);
  }

  function aoFechar() {
    const dialogo = painel.current;
    if (!dialogo || dialogo.open) return;
    // Gravando, não dá para desistir: o painel volta.
    if (guardando) dialogo.showModal();
    else aoDescartar();
  }

  const longo = [...texto].length > TEXTO_MAXIMO;

  return (
    <dialog
      ref={painel}
      aria-labelledby={id}
      // Esc não descarta: apagaria sem querer o que ela corrigiu. Há o botão "Descartar".
      onCancel={(evento) => evento.preventDefault()}
      onClose={aoFechar}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-superficie p-0 text-texto backdrop:bg-marca-escura/50 sm:m-auto sm:h-fit sm:max-h-[90dvh] sm:max-w-2xl sm:rounded-cartao"
    >
      <div className="flex flex-col gap-4 px-seguro pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
        <h2 id={id} ref={titulo} tabIndex={-1} className="font-titulo text-3xl text-acao outline-none">
          Confira o texto
        </h2>
        <p>Corrija o que foi lido errado. Nada foi guardado ainda.</p>
        <label className="flex flex-col gap-1.5 text-sm font-bold text-marca">
          Texto do currículo
          <textarea
            value={texto}
            readOnly={guardando}
            onChange={(evento) => setTexto(evento.target.value)}
            className="h-[45dvh] min-h-40 w-full rounded-campo border border-borda-campo p-3 text-base font-normal text-texto"
          />
        </label>
        {longo && <Aviso variante="erro">O texto passa de 30.000 caracteres.</Aviso>}
        <fieldset disabled={guardando} className="flex min-w-0 flex-col gap-1">
          <legend className="font-bold text-marca">Retirar antes de guardar</legend>
          {opcionais.map((trecho) => (
            <div key={trecho.texto} className="flex flex-col">
              <label className="flex min-h-11 items-center gap-2 wrap-anywhere">
                <input
                  type="checkbox"
                  checked={marcados.has(trecho.texto)}
                  onChange={(evento) => marcar(trecho.texto, evento.target.checked)}
                  className="size-4.5 shrink-0 accent-acao"
                />
                <span className="min-w-0">{`${CATEGORIAS[trecho.categoria]}: ${trecho.texto}`}</span>
              </label>
              {marcados.has(trecho.texto) && !texto.includes(trecho.texto) && (
                <p className="text-sm font-bold wrap-anywhere text-acao">
                  {`"${trecho.texto}" não está mais no texto como foi lido. Se mudou esse trecho, apague-o à mão.`}
                </p>
              )}
            </div>
          ))}
          <p className="text-sm">E-mail, telefone, CPF e CEP são sempre retirados.</p>
          {sempre.length > 0 && (
            <p className="text-sm wrap-anywhere text-texto-suave">{`Encontrados: ${sempre.map((t) => t.texto).join(', ')}`}</p>
          )}
        </fieldset>
        {falha && <Aviso variante="erro">{falha}</Aviso>}
        <div className="flex flex-wrap gap-3">
          <Botao
            carregando={guardando}
            disabled={bloqueado || textoInvalido(texto)}
            onClick={() => {
              const pronto = prepararParaGuardar(texto, leitura.trechos, marcados);
              aoGuardar({ ...pronto, origem: leitura.origem, modelo: leitura.modelo });
            }}
          >
            Guardar currículo
          </Botao>
          <Botao variante="contorno" disabled={guardando} onClick={aoDescartar}>
            Descartar
          </Botao>
        </div>
      </div>
    </dialog>
  );
}
