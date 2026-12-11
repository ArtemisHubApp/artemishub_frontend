import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

interface PropsDoCampo extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  rotulo: ReactNode;
  /** O rótulo continua para o leitor de tela, só não aparece (campo que já tem placeholder e botão ao lado). */
  ocultarRotulo?: boolean;
  dica?: string;
  erro?: string;
  /** Botão dentro do campo, à direita; o texto digitado não passa por baixo dele. */
  acessorio?: ReactNode;
}

/** Campo de texto com rótulo visível; fonte de 16 px para o iPhone não dar zoom. */
export function Campo({ rotulo, ocultarRotulo, dica, erro, acessorio, ...resto }: PropsDoCampo) {
  const id = useId();
  const idDaDescricao = `${id}-descricao`;
  const descricao = erro ?? dica;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={ocultarRotulo ? 'sr-only' : 'font-bold text-marca'}>
        {rotulo}
      </label>
      <div className="relative">
        <input
          {...resto}
          id={id}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descricao ? idDaDescricao : undefined}
          className={
            'min-h-12 w-full rounded-campo border bg-superficie px-4 text-base text-texto disabled:bg-fundo-alternativo ' +
            // O Edge desenha um olho próprio na senha; o nosso é o único.
            (acessorio ? 'pr-12 [&::-ms-reveal]:hidden ' : '') +
            (erro ? 'border-2 border-erro' : 'border-borda-campo')
          }
        />
        {acessorio && <div className="absolute inset-y-0 right-0.5 flex items-center">{acessorio}</div>}
      </div>
      {descricao && (
        <p id={idDaDescricao} role={erro ? 'alert' : undefined} className={erro ? 'text-base font-bold text-erro' : 'text-base text-texto-suave'}>
          {descricao}
        </p>
      )}
    </div>
  );
}
