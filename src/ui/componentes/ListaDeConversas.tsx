import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ConversaRespondendo } from '../../aplicacao/erros';
import { deOutraSessao } from '../../aplicacao/oraculo/naContaDaTela';
import type { Conversa } from '../../dominio/conversa';
import { mensagemDeFalha } from '../formularios/mensagens';
import { Aviso } from './Aviso';
import { Botao, BotaoLink } from './Botao';

interface PropsDaLista {
  conversas: readonly Conversa[];
  /** A que está aberta. */
  atual?: string;
  /** Endereço da conversa; sem id, o de uma nova. */
  caminho: (id?: string) => string;
  aoEscolher?: () => void;
  temMais?: boolean;
  carregandoMais?: boolean;
  aoCarregarMais: () => void;
  /** Com ela, cada conversa ganha "Apagar", depois de uma confirmação. Rejeita se não apagou. */
  aoApagar?: (id: string) => Promise<void>;
  /** Estados da lista (carregando, falha, vazia), antes de "Nova conversa". */
  children?: ReactNode;
}

const nomeDa = (conversa: Conversa) => conversa.titulo ?? 'Conversa sem pergunta';

/** Os links das conversas, o botão da página seguinte e, abaixo, "Nova conversa". */
export function ListaDeConversas({
  conversas,
  atual,
  caminho,
  aoEscolher,
  temMais,
  carregandoMais,
  aoCarregarMais,
  aoApagar,
  children,
}: PropsDaLista) {
  const raiz = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  /** Quantas havia quando ela pediu mais: o foco vai para a primeira que chegar. */
  const pedidas = useRef<number>(null);
  const [confirmando, setConfirmando] = useState<string>();
  const [apagando, setApagando] = useState(false);
  const [falha, setFalha] = useState<{ id: string; mensagem: string }>();
  /** Depois de apagar, o botão some: o foco vai para o primeiro link da lista quando ela mudar. */
  const focarNaLista = useRef(false);
  const pergunta = useRef<HTMLParagraphElement>(null);
  const aviso = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (pedidas.current === null || conversas.length <= pedidas.current) return;
    lista.current?.querySelectorAll('a')[pedidas.current]?.focus();
    pedidas.current = null;
  }, [conversas.length]);

  useEffect(() => {
    if (!focarNaLista.current) return;
    focarNaLista.current = false;
    raiz.current?.querySelector('a')?.focus();
  }, [conversas]);

  useEffect(() => {
    if (confirmando) pergunta.current?.focus();
  }, [confirmando]);
  useEffect(() => aviso.current?.focus(), [falha]);

  function carregarMais() {
    pedidas.current = conversas.length;
    aoCarregarMais();
  }

  function cancelar(id: string) {
    setConfirmando(undefined);
    // O botão de confirmar vai sumir: o foco volta ao que abriu a pergunta.
    setTimeout(() => lista.current?.querySelector<HTMLElement>(`[data-apagar="${id}"]`)?.focus());
  }

  async function apagar(id: string) {
    if (!aoApagar) return;
    setApagando(true);
    focarNaLista.current = true;
    try {
      await aoApagar(id);
    } catch (erro) {
      focarNaLista.current = false;
      if (deOutraSessao(erro)) return;
      const motivo = erro instanceof ConversaRespondendo ? erro.message : mensagemDeFalha(erro);
      setFalha({ id, mensagem: `Não deu para apagar a conversa. ${motivo}` });
    } finally {
      setApagando(false);
      setConfirmando(undefined);
    }
  }

  return (
    <div ref={raiz} className="flex w-full flex-col gap-3">
      {conversas.length > 0 && (
        <ul ref={lista} className="flex flex-col gap-1">
          {conversas.map((conversa) => (
            <li key={conversa.id} className="flex flex-col gap-1">
              <div className="flex items-center gap-1">
                <Link
                  to={caminho(conversa.id)}
                  onClick={aoEscolher}
                  aria-current={conversa.id === atual ? 'page' : undefined}
                  className={`flex min-h-12 min-w-0 flex-1 items-center rounded-campo px-3.5 py-2.5 text-sm font-medium wrap-anywhere text-marca ${conversa.id === atual ? 'bg-destaque' : 'hover:bg-superficie-suave'}`}
                >
                  {nomeDa(conversa)}
                </Link>
                {aoApagar && (
                  <button
                    type="button"
                    data-apagar={conversa.id}
                    aria-label={`Apagar conversa: ${nomeDa(conversa)}`}
                    disabled={apagando}
                    onClick={() => {
                      setFalha(undefined);
                      setConfirmando(conversa.id);
                    }}
                    className="min-h-12 rounded-campo px-3 text-sm font-medium text-acao underline hover:bg-superficie-suave disabled:opacity-60"
                  >
                    Apagar
                  </button>
                )}
              </div>
              {confirmando === conversa.id && (
                <div className="flex flex-col items-start gap-2 px-3.5 pb-2">
                  <p ref={pergunta} tabIndex={-1} className="font-bold text-marca">
                    Apagar esta conversa? Não dá para desfazer.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Botao carregando={apagando} onClick={() => void apagar(conversa.id)}>
                      Sim, apagar
                    </Botao>
                    <Botao variante="contorno" disabled={apagando} onClick={() => cancelar(conversa.id)}>
                      Cancelar
                    </Botao>
                  </div>
                </div>
              )}
              {falha?.id === conversa.id && (
                <div className="px-3.5 pb-2">
                  <Aviso variante="erro" ref={aviso}>
                    {falha.mensagem}
                  </Aviso>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {temMais && (
        <Botao variante="contorno" carregando={carregandoMais} onClick={carregarMais}>
          Carregar mais conversas
        </Botao>
      )}
      {children}
      <BotaoLink para={caminho()} variante="suave" aoClicar={aoEscolher}>
        Nova conversa
      </BotaoLink>
    </div>
  );
}
