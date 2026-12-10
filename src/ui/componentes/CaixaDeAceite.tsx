import { useId } from 'react';
import { LinkDeTexto } from './LinkDeTexto';

interface PropsDaCaixaDeAceite {
  texto: string;
  /** Nome do documento aceito, que vira o link. */
  documento: string;
  para: string;
  /** Nome no formulário: é por ele que a tela leva o foco à caixa recusada. */
  name?: string;
  marcada: boolean;
  aoMudar: (marcada: boolean) => void;
  /** Mensagem embaixo da caixa, anunciada e ligada a ela. */
  erro?: string;
}

/**
 * "Li e concordo com o <documento>": uma frase só, que quebra em linhas como texto (numa linha a 390 px). O link fica
 * fora do rótulo, para abrir sem marcar a caixa; a caixa tem o alvo de 44 px por conta própria. O erro fica embaixo,
 * alinhado ao texto.
 */
export function CaixaDeAceite({ texto, documento, para, name, marcada, aoMudar, erro }: PropsDaCaixaDeAceite) {
  const id = useId();
  const idDoErro = `${id}-erro`;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-start">
        {/* -ml-2.5: a caixa de 24 px no alvo de 44 px fica alinhada aos campos; o texto começa 10 px depois dela. */}
        <label className="-ml-2.5 grid size-11 shrink-0 place-items-center">
          <input
            id={id}
            type="checkbox"
            name={name}
            aria-label={`${texto} ${documento}`}
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? idDoErro : undefined}
            checked={marcada}
            onChange={(evento) => aoMudar(evento.target.checked)}
            className="size-6 accent-acao"
          />
        </label>
        <p className="min-w-0 self-center text-[0.9375rem] leading-normal">
          <label htmlFor={id}>{texto}</label>{' '}
          <LinkDeTexto para={para} variante="discreto" naFrase>
            {documento}
          </LinkDeTexto>
        </p>
      </div>
      {erro && (
        <p id={idDoErro} role="alert" className="ml-8.5 text-sm font-bold text-erro">
          {erro}
        </p>
      )}
    </div>
  );
}
