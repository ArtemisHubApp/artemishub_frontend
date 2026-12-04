import { useEffect, useId, useRef, useState } from 'react';
import { Icone } from './Icone';
import { Pilula } from './Pilula';

export interface OpcaoDoFiltro {
  valor: string;
  rotulo: string;
}

interface PropsDoFiltroSuspenso {
  rotulo: string;
  opcoes: readonly OpcaoDoFiltro[];
  escolhidos: readonly string[];
  aoMudar: (escolhidos: string[]) => void;
  /** Escolha única: a nova troca a anterior. */
  unico?: boolean;
}

const BASE =
  'inline-flex min-h-11 items-center gap-2 rounded-pilula border py-0 pr-3.5 pl-4.5 font-bold whitespace-nowrap text-marca hover:bg-superficie-suave motion-safe:transition-colors';

/** Filtro com visual de pílula que abre uma caixa de opções; Esc e clique fora fecham. */
export function FiltroSuspenso({ rotulo, opcoes, escolhidos, aoMudar, unico = false }: PropsDoFiltroSuspenso) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const gatilho = useRef<HTMLButtonElement>(null);
  const idDaCaixa = useId();
  const contagem = escolhidos.length;

  useEffect(() => {
    if (!aberto) return;
    function fecharSeFora(evento: PointerEvent) {
      if (!raiz.current?.contains(evento.target as Node)) setAberto(false);
    }
    document.addEventListener('pointerdown', fecharSeFora);
    return () => document.removeEventListener('pointerdown', fecharSeFora);
  }, [aberto]);

  function alternar(valor: string) {
    const ligada = escolhidos.includes(valor);
    if (unico) aoMudar(ligada ? [] : [valor]);
    else aoMudar(ligada ? escolhidos.filter((v) => v !== valor) : [...escolhidos, valor]);
  }

  return (
    <div
      ref={raiz}
      className="relative"
      onKeyDown={(evento) => {
        if (evento.key !== 'Escape' || !aberto) return;
        evento.stopPropagation();
        setAberto(false);
        gatilho.current?.focus();
      }}
    >
      <button
        ref={gatilho}
        type="button"
        aria-haspopup="true"
        aria-expanded={aberto}
        aria-controls={aberto ? idDaCaixa : undefined}
        onClick={() => setAberto(!aberto)}
        className={`${BASE} ${contagem > 0 ? 'border-marca bg-superficie-suave' : 'border-borda-acao bg-superficie'}`}
      >
        {contagem > 0 ? `${rotulo} (${contagem})` : rotulo}
        <span className={`motion-safe:transition-transform ${aberto ? 'rotate-180' : ''}`}>
          <Icone nome="baixo" tamanho={18} />
        </span>
      </button>
      {aberto && (
        <div
          id={idDaCaixa}
          role="group"
          aria-label={rotulo}
          className="absolute top-[calc(100%+0.5rem)] left-0 z-20 flex w-max max-w-[min(22.5rem,calc(100vw-2rem))] flex-col gap-3 rounded-cartao bg-superficie p-4 shadow-flutuante"
        >
          <div className="flex flex-wrap gap-2.5">
            {opcoes.map((opcao) => (
              <Pilula
                key={opcao.valor}
                ligada={escolhidos.includes(opcao.valor)}
                aoClicar={() => alternar(opcao.valor)}
              >
                {opcao.rotulo}
              </Pilula>
            ))}
          </div>
          <button
            type="button"
            onClick={() => aoMudar([])}
            className="min-h-11 self-start px-1 font-bold text-acao underline underline-offset-4"
          >
            Limpar
          </button>
        </div>
      )}
    </div>
  );
}
