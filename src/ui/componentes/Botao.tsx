import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { Link } from 'react-router';

export type VarianteDoBotao = 'primario' | 'contorno' | 'suave';

const BASE =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-pilula px-5.5 font-bold ' +
  'motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTES: Record<VarianteDoBotao, string> = {
  primario: 'bg-acao text-texto-sobre-acao enabled:hover:bg-marca-escura',
  contorno: 'border border-borda-botao bg-botao-contorno text-acao-texto enabled:hover:bg-botao-contorno-hover',
  suave: 'border border-borda-botao bg-botao-suave text-marca enabled:hover:bg-botao-suave-hover',
};

function classesDoBotao(variante: VarianteDoBotao): string {
  return `${BASE} ${VARIANTES[variante]}`;
}

interface PropsDoBotao extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteDoBotao;
  carregando?: boolean;
  /** Para devolver o foco ao botão por programa. */
  ref?: Ref<HTMLButtonElement>;
}

export function Botao({ variante = 'primario', carregando = false, disabled, type = 'button', children, ...resto }: PropsDoBotao) {
  return (
    <button {...resto} type={type} disabled={disabled || carregando} aria-busy={carregando || undefined} className={classesDoBotao(variante)}>
      {carregando && (
        <span aria-hidden="true" className="size-4 rounded-pilula border-2 border-current border-t-transparent motion-safe:animate-spin" />
      )}
      {children}
    </button>
  );
}

interface PropsDoBotaoLink {
  para: string;
  variante?: VarianteDoBotao;
  /** Além de navegar (fechar o painel em que o link está, por exemplo). */
  aoClicar?: () => void;
  children: ReactNode;
}

/** Navegação com a aparência de botão: é um link, para o leitor de tela e o "abrir em nova aba". */
export function BotaoLink({ para, variante = 'primario', aoClicar, children }: PropsDoBotaoLink) {
  return (
    <Link to={para} onClick={aoClicar} className={classesDoBotao(variante)}>
      {children}
    </Link>
  );
}
