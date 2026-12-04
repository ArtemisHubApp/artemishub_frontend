import { useId, type ComponentProps } from 'react';

interface PropsDaAreaDeTexto extends Omit<ComponentProps<'textarea'>, 'id'> {
  rotulo: string;
  dica?: string;
  erro?: string;
  /** Texto à direita, sob o campo, como "12 de 1000 caracteres"; o leitor de tela o lê como descrição. */
  contador?: string;
}

/** Texto de várias linhas com rótulo visível, do mesmo estilo do Campo; fonte de 16 px para o iPhone. */
export function AreaDeTexto({ rotulo, dica, erro, contador, className, ...resto }: PropsDaAreaDeTexto) {
  const id = useId();
  const idDaDescricao = `${id}-descricao`;
  const idDoContador = `${id}-contador`;
  const descricao = erro ?? dica;
  const descritoPor = [descricao && idDaDescricao, contador && idDoContador].filter(Boolean).join(' ');
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-bold text-marca">
        {rotulo}
      </label>
      <textarea
        rows={5}
        {...resto}
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descritoPor || undefined}
        className={
          'w-full rounded-campo border bg-superficie px-4 py-3 text-base leading-relaxed text-texto disabled:bg-fundo-alternativo ' +
          (erro ? 'border-2 border-acao' : 'border-borda-campo') +
          (className ? ` ${className}` : '')
        }
      />
      {descricao && (
        <p id={idDaDescricao} role={erro ? 'alert' : undefined} className={erro ? 'text-base font-bold text-acao' : 'text-base text-texto-suave'}>
          {descricao}
        </p>
      )}
      {contador && (
        <span id={idDoContador} className="self-end text-sm text-texto-suave">
          {contador}
        </span>
      )}
    </div>
  );
}
