import { useId, type SelectHTMLAttributes } from 'react';
import { Icone } from './Icone';

export interface OpcaoDoSeletor {
  codigo: string;
  rotulo: string;
}

interface PropsDoSeletor extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'children'> {
  rotulo: string;
  opcoes: readonly OpcaoDoSeletor[];
  /** Primeira opção, sem valor ("Escolha o estado"); sem ela, o seletor sempre tem uma escolha. */
  vazio?: string;
  dica?: string;
  erro?: string;
}

/** Lista de escolha com rótulo visível, do mesmo tamanho e da mesma borda do Campo; fonte de 16 px para o iPhone. */
export function Seletor({ rotulo, opcoes, vazio, dica, erro, ...resto }: PropsDoSeletor) {
  const id = useId();
  const idDaDescricao = `${id}-descricao`;
  const descricao = erro ?? dica;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="font-bold text-marca">
        {rotulo}
      </label>
      <div className="relative">
        <select
          {...resto}
          id={id}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descricao ? idDaDescricao : undefined}
          className={
            'min-h-12 w-full appearance-none rounded-campo border bg-superficie pr-12 pl-4 text-base text-texto disabled:bg-fundo-alternativo ' +
            (erro ? 'border-2 border-acao' : 'border-borda-campo')
          }
        >
          {vazio !== undefined && <option value="">{vazio}</option>}
          {opcoes.map((opcao) => (
            <option key={opcao.codigo} value={opcao.codigo}>
              {opcao.rotulo}
            </option>
          ))}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-marca">
          <Icone nome="baixo" />
        </span>
      </div>
      {descricao && (
        <p id={idDaDescricao} role={erro ? 'alert' : undefined} className={erro ? 'text-base font-bold text-acao' : 'text-base text-texto-suave'}>
          {descricao}
        </p>
      )}
    </div>
  );
}
