import type { ReactNode } from 'react';
import type { Opcao } from '../../dominio/perfil';

interface PropsDasOpcoes<T extends string> {
  legenda: string;
  /** Lida junto com a legenda, abaixo dela. */
  dica?: string;
  opcoes: readonly Opcao<T>[];
  selecionadas: readonly T[];
  /** Caixas de marcar; sem isso, rádios. */
  multipla: boolean;
  /** Atingido, as não marcadas ficam desabilitadas. */
  maximo?: number;
  nome: string;
  aoMudar: (selecionadas: T[]) => void;
  formato?: 'lista' | 'pilulas';
  /** Esconde a legenda da vista (ela segue lida); para quando um título já diz a pergunta. */
  legendaEscondida?: boolean;
}

function Marcador({ multipla }: { multipla: boolean }): ReactNode {
  const forma = multipla ? 'rounded-md' : 'rounded-full';
  return (
    <span
      aria-hidden="true"
      className={`grid size-6 shrink-0 place-items-center border-2 border-borda-campo bg-superficie transition-colors duration-(--duracao-estado) ease-(--ease-saida) group-has-checked:border-acao group-has-checked:bg-acao ${forma}`}
    >
      <svg viewBox="0 0 16 16" className="size-3.5 opacity-0 group-has-checked:opacity-100">
        <path
          d="M3 8.5l3 3 7-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          className="text-texto-sobre-acao"
        />
      </svg>
    </span>
  );
}

/**
 * Escolha única (rádio) ou várias (caixa), com os campos nativos dentro de um `fieldset`: setas,
 * espaço e leitor de tela funcionam sem nada a mais. A marcação não depende só da cor (ganha o visto).
 */
export function Opcoes<T extends string>({
  legenda,
  dica,
  opcoes,
  selecionadas,
  multipla,
  maximo,
  nome,
  aoMudar,
  formato = 'lista',
  legendaEscondida = false,
}: PropsDasOpcoes<T>) {
  const cheio = multipla && maximo !== undefined && selecionadas.length >= maximo;
  const idDaDica = `${nome}-dica`;

  function mudar(codigo: T, marcada: boolean) {
    if (!multipla) {
      aoMudar([codigo]);
      return;
    }
    const proximas = marcada ? [...selecionadas, codigo] : selecionadas.filter((item) => item !== codigo);
    aoMudar(opcoes.map((opcao) => opcao.codigo).filter((item) => proximas.includes(item)));
  }

  const lista = formato === 'lista';
  return (
    <fieldset className="min-w-0" aria-describedby={dica ? idDaDica : undefined}>
      <legend className={legendaEscondida ? 'sr-only' : 'mb-1 font-bold text-texto'}>{legenda}</legend>
      {dica && (
        <p id={idDaDica} className="mb-4 text-base text-texto-suave">
          {dica}
        </p>
      )}
      <div className={lista ? 'flex flex-col gap-2.5' : 'flex flex-wrap gap-2'}>
        {opcoes.map((opcao) => {
          const marcada = selecionadas.includes(opcao.codigo);
          const desabilitada = cheio && !marcada;
          return (
            <label
              key={opcao.codigo}
              className={`group flex cursor-pointer items-center gap-3 border bg-superficie text-texto transition-colors duration-(--duracao-estado) ease-(--ease-saida) has-checked:border-acao-texto has-checked:bg-superficie-suave has-disabled:cursor-not-allowed has-disabled:text-texto-suave has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-foco ${
                lista
                  ? 'min-h-14 rounded-campo border-borda-campo px-4 py-3'
                  : 'min-h-11 rounded-pilula border-borda-campo px-4 py-2'
              }`}
            >
              <input
                type={multipla ? 'checkbox' : 'radio'}
                name={nome}
                value={opcao.codigo}
                checked={marcada}
                disabled={desabilitada}
                onChange={(evento) => mudar(opcao.codigo, evento.target.checked)}
                className="sr-only"
              />
              <Marcador multipla={multipla} />
              <span className="min-w-0 break-words hyphens-auto">{opcao.rotulo}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
