import { useId, useState, type KeyboardEvent } from 'react';
import { useOcupacoes } from '../../aplicacao/mercado/useOcupacoes';
import type { Ocupacao } from '../../dominio/mercado';

interface PropsDoCampoDeCargo {
  escolhida: Ocupacao | null;
  aoEscolher: (ocupacao: Ocupacao) => void;
}

/** Combobox da CBO: ela digita, a busca sugere até 5 ocupações, e a escolha vale pelo código. */
export function CampoDeCargo({ escolhida, aoEscolher }: PropsDoCampoDeCargo) {
  const id = useId();
  const idDaLista = `${id}-lista`;
  const [digitado, setDigitado] = useState<string | null>(null);
  const [ativa, setAtiva] = useState(-1);
  const { ocupacoes: sugestoes, situacao } = useOcupacoes(digitado);
  const semResultado = digitado !== null && (situacao === 'nada' || situacao === 'falhou');
  const aberta = digitado !== null && sugestoes.length > 0;

  function escolher(ocupacao: Ocupacao) {
    setDigitado(null);
    setAtiva(-1);
    aoEscolher(ocupacao);
  }

  function aoTeclar(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === 'Escape') {
      setDigitado(null);
      return;
    }
    if (!aberta) return;
    if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      evento.preventDefault();
      const passo = evento.key === 'ArrowDown' ? 1 : -1;
      setAtiva((atual) => (atual + passo + sugestoes.length) % sugestoes.length);
    } else if (evento.key === 'Enter' && sugestoes[ativa]) {
      evento.preventDefault();
      escolher(sugestoes[ativa]);
    }
  }

  return (
    <div className="relative flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="font-bold text-marca">
        Cargo
      </label>
      <input
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={aberta}
        aria-controls={idDaLista}
        aria-activedescendant={aberta && ativa >= 0 ? `${id}-opcao-${ativa}` : undefined}
        value={digitado ?? escolhida?.nome ?? ''}
        placeholder="Ex.: analista de dados"
        onChange={(evento) => {
          setDigitado(evento.target.value);
          setAtiva(-1);
        }}
        onKeyDown={aoTeclar}
        onBlur={() => setDigitado(null)}
        className="min-h-12 w-full rounded-campo border border-borda-campo bg-superficie px-4 text-base text-texto"
      />
      {semResultado && (
        <p
          role="status"
          className="absolute top-full right-0 left-0 z-10 mt-1 rounded-campo border border-borda bg-superficie px-4 py-3 text-texto-suave shadow-flutuante"
        >
          {situacao === 'falhou'
            ? 'Não deu para buscar agora. Tente de novo em instantes.'
            : 'Não encontramos esse cargo. Tente outra palavra, como o nome da função.'}
        </p>
      )}
      <ul
        id={idDaLista}
        role="listbox"
        aria-label="Cargos encontrados"
        hidden={!aberta}
        className="absolute top-full right-0 left-0 z-10 mt-1 overflow-hidden rounded-campo border border-borda bg-superficie shadow-flutuante"
      >
        {sugestoes.map((ocupacao, indice) => (
          <li
            key={ocupacao.cbo}
            id={`${id}-opcao-${indice}`}
            role="option"
            aria-selected={indice === ativa}
            // mousedown: escolhe antes do blur do campo fechar a lista
            onMouseDown={(evento) => {
              evento.preventDefault();
              escolher(ocupacao);
            }}
            className="cursor-pointer px-4 py-3 aria-selected:bg-superficie-suave hover:bg-superficie-suave"
          >
            {ocupacao.nome}
          </li>
        ))}
      </ul>
    </div>
  );
}
