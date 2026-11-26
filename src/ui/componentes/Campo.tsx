import { useId, type InputHTMLAttributes } from 'react';

interface PropsDoCampo extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  rotulo: string;
  dica?: string;
  erro?: string;
}

/** Campo de texto com rótulo visível; fonte de 16 px para o iPhone não dar zoom. */
export function Campo({ rotulo, dica, erro, ...resto }: PropsDoCampo) {
  const id = useId();
  const idDaDescricao = `${id}-descricao`;
  const descricao = erro ?? dica;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-bold text-marca">
        {rotulo}
      </label>
      <input
        {...resto}
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao ? idDaDescricao : undefined}
        className={
          'min-h-12 rounded-campo border bg-superficie px-4 text-base text-texto disabled:bg-fundo-alternativo ' +
          (erro ? 'border-2 border-acao' : 'border-borda-campo')
        }
      />
      {descricao && (
        <p id={idDaDescricao} role={erro ? 'alert' : undefined} className={erro ? 'text-sm font-bold text-acao' : 'text-sm text-texto-suave'}>
          {descricao}
        </p>
      )}
    </div>
  );
}
