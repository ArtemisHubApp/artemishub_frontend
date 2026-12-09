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
 * "Li e concordo com o <documento>" numa linha: a caixa fora do texto, e o texto e o link no mesmo bloco, para o link
 * quebrar junto com as palavras. O link fica fora do rótulo, para abrir sem marcar a caixa.
 */
export function CaixaDeAceite({ texto, documento, para, name, marcada, aoMudar, erro }: PropsDaCaixaDeAceite) {
  const id = useId();
  const idDoErro = `${id}-erro`;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex min-h-11 items-center gap-3">
        <input
          id={id}
          type="checkbox"
          name={name}
          aria-label={`${texto} ${documento}`}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? idDoErro : undefined}
          checked={marcada}
          onChange={(evento) => aoMudar(evento.target.checked)}
          className="size-6 shrink-0 accent-acao"
        />
        <span className="text-[0.9375rem] leading-normal">
          <label htmlFor={id}>{texto}</label>{' '}
          <LinkDeTexto para={para} variante="discreto">
            {documento}
          </LinkDeTexto>
        </span>
      </div>
      {erro && (
        <p id={idDoErro} role="alert" className="ml-9 text-sm font-bold text-acao">
          {erro}
        </p>
      )}
    </div>
  );
}
