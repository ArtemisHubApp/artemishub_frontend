import { LinkDeTexto } from './LinkDeTexto';

interface PropsDaCaixaDeAceite {
  texto: string;
  /** Nome do documento aceito, que vira o link. */
  documento: string;
  para: string;
  marcada: boolean;
  aoMudar: (marcada: boolean) => void;
}

/** "Li e concordo com o <documento>": o link fica fora do rótulo, para abrir sem marcar a caixa. */
export function CaixaDeAceite({ texto, documento, para, marcada, aoMudar }: PropsDaCaixaDeAceite) {
  return (
    <div className="flex flex-wrap items-center gap-x-1.5">
      <label className="flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          aria-label={`${texto} ${documento}`}
          checked={marcada}
          onChange={(evento) => aoMudar(evento.target.checked)}
          className="size-5.5 shrink-0 accent-acao"
        />
        {texto}
      </label>{' '}
      <LinkDeTexto para={para}>{documento}</LinkDeTexto>
    </div>
  );
}
