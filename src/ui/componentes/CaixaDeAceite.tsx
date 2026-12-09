import { useId } from 'react';
import { LinkDeTexto } from './LinkDeTexto';

interface PropsDaCaixaDeAceite {
  texto: string;
  /** Nome do documento aceito, que vira o link. */
  documento: string;
  para: string;
  marcada: boolean;
  aoMudar: (marcada: boolean) => void;
}

/**
 * "Li e concordo com o <documento>": uma frase só, que quebra em linhas como texto. O link fica fora do rótulo,
 * para abrir sem marcar a caixa; a caixa tem o alvo de 44 px por conta própria.
 */
export function CaixaDeAceite({ texto, documento, para, marcada, aoMudar }: PropsDaCaixaDeAceite) {
  const id = useId();
  return (
    <div className="flex items-start gap-1.5 text-base">
      <label className="grid size-11 shrink-0 place-items-center">
        <input
          id={id}
          type="checkbox"
          aria-label={`${texto} ${documento}`}
          checked={marcada}
          onChange={(evento) => aoMudar(evento.target.checked)}
          className="size-4.5 accent-acao"
        />
      </label>
      <p className="min-w-0 self-center">
        <label htmlFor={id}>{texto}</label>{' '}
        <LinkDeTexto para={para} variante="discreto" naFrase>
          {documento}
        </LinkDeTexto>
      </p>
    </div>
  );
}
