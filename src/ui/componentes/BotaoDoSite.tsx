import { Icone } from './Icone';

interface Props {
  url: URL;
  /** O texto do botão, que também começa o nome acessível. */
  rotulo: string;
  /** Dito só ao leitor de tela, depois do rótulo: o nome do item, para os links não ficarem iguais. */
  complemento?: string;
  /**
   * texto: rótulo e ícone; compacto: no celular, só o ícone; redondo: só o ícone, num círculo. O rótulo continua
   * para o leitor de tela em todos.
   */
  forma?: 'texto' | 'compacto' | 'redondo';
  /** Anel claro em volta, para o botão vermelho se separar de um cartão escuro (só aparece no tema escuro). */
  comAnel?: boolean;
}

const FORMAS = {
  texto: { botao: 'min-h-11 px-4', rotulo: undefined },
  compacto: { botao: 'min-h-11 min-w-11 px-3 sm:px-5', rotulo: 'sr-only sm:not-sr-only' },
  redondo: { botao: 'size-13 shrink-0', rotulo: 'sr-only' },
};

/** Botão-link para o site de quem anunciou (vaga, curso, evento): abre em nova aba e avisa isso ao leitor de tela. */
export function BotaoDoSite({ url, rotulo, complemento, forma = 'texto', comAnel = false }: Props) {
  const { botao, rotulo: classeDoRotulo } = FORMAS[forma];
  return (
    <a
      href={url.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-pilula bg-acao font-bold text-texto-sobre-acao hover:bg-marca-escura ${botao}${comAnel ? ' ring-2 ring-tipo-anel' : ''}`}
    >
      <span className={classeDoRotulo}>{rotulo}</span>
      {complemento && <span className="sr-only"> {complemento}</span>}
      <span className="sr-only"> (abre em nova aba)</span>
      <Icone nome="externo" tamanho={16} />
    </a>
  );
}
