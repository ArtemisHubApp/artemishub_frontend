import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { Conversa } from '../../dominio/conversa';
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
  /** Estados da lista (carregando, falha, vazia), antes de "Nova conversa". */
  children?: ReactNode;
}

/** Os links das conversas, o botão da página seguinte e, abaixo, "Nova conversa". */
export function ListaDeConversas({ conversas, atual, caminho, aoEscolher, temMais, carregandoMais, aoCarregarMais, children }: PropsDaLista) {
  const lista = useRef<HTMLUListElement>(null);
  /** Quantas havia quando ela pediu mais: o foco vai para a primeira que chegar. */
  const pedidas = useRef<number>(null);

  useEffect(() => {
    if (pedidas.current === null || conversas.length <= pedidas.current) return;
    lista.current?.querySelectorAll('a')[pedidas.current]?.focus();
    pedidas.current = null;
  }, [conversas.length]);

  function carregarMais() {
    pedidas.current = conversas.length;
    aoCarregarMais();
  }

  return (
    <div className="flex w-full flex-col gap-3">
      {conversas.length > 0 && (
        <ul ref={lista} className="flex flex-col gap-1">
          {conversas.map((conversa) => (
            <li key={conversa.id}>
              <Link
                to={caminho(conversa.id)}
                onClick={aoEscolher}
                aria-current={conversa.id === atual ? 'page' : undefined}
                className={`flex min-h-12 items-center rounded-campo px-3.5 py-2.5 text-sm font-medium wrap-anywhere text-marca ${conversa.id === atual ? 'bg-destaque' : 'hover:bg-superficie-suave'}`}
              >
                {conversa.titulo ?? 'Conversa sem pergunta'}
              </Link>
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
