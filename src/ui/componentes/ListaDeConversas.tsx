import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import type { Conversa } from '../../dominio/conversa';
import { Botao } from './Botao';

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
}

const ITEM = 'flex min-h-11 items-center rounded-campo px-3 py-2 [overflow-wrap:anywhere]';

/** Links para "Nova conversa" e para cada conversa, e o botão da página seguinte. */
export function ListaDeConversas({ conversas, atual, caminho, aoEscolher, temMais, carregandoMais, aoCarregarMais }: PropsDaLista) {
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
    <div className="flex w-full flex-col gap-2">
      <Link to={caminho()} onClick={aoEscolher} className={`${ITEM} border border-borda-acao font-bold text-acao hover:bg-superficie-suave`}>
        Nova conversa
      </Link>
      <ul ref={lista} className="flex flex-col gap-1">
        {conversas.map((conversa) => (
          <li key={conversa.id}>
            <Link
              to={caminho(conversa.id)}
              onClick={aoEscolher}
              aria-current={conversa.id === atual ? 'page' : undefined}
              className={`${ITEM} ${conversa.id === atual ? 'bg-destaque font-bold text-marca' : 'text-texto hover:bg-superficie-suave'}`}
            >
              {conversa.titulo ?? 'Conversa sem pergunta'}
            </Link>
          </li>
        ))}
      </ul>
      {temMais && (
        <Botao variante="suave" carregando={carregandoMais} onClick={carregarMais}>
          Carregar mais conversas
        </Botao>
      )}
    </div>
  );
}
