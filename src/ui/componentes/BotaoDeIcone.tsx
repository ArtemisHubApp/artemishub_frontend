import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { ESTILO_DA_BARRA } from './estiloDaBarra';
import { Icone, type NomeDoIcone } from './Icone';

const VARIANTES = {
  discreto: 'rounded-campo text-marca hover:bg-fundo',
  /** Redondo, com borda: as setas de um carrossel. */
  contorno: 'rounded-pilula border border-borda-botao bg-botao-contorno text-marca hover:bg-botao-contorno-hover',
  /** A ação principal ao lado de um campo: envia o formulário. */
  enviar: 'rounded-pilula bg-acao text-texto-sobre-acao enabled:hover:bg-marca-escura disabled:cursor-not-allowed disabled:opacity-60',
  /** Barra do topo de uma tela (a seta de voltar de Entrar no celular): 48 px, sem borda e sem fundo. */
  barra: ESTILO_DA_BARRA,
} as const;

type PropsDoBotaoDeIcone = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'aria-label' | 'className' | 'children'> & {
  /** Nome acessível: o ícone é decorativo. */
  rotulo: string;
  icone: NomeDoIcone;
  /** `enviar` é o único que envia formulário. */
  variante?: keyof typeof VARIANTES;
  carregando?: boolean;
  /** Texto que aparece ao lado do ícone a partir de uma largura; o nome continua sendo o `rotulo`. */
  texto?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
};

/** Botão de ícone, de 44 px (48 px na variante `barra`). */
export function BotaoDeIcone({ rotulo, icone, variante = 'discreto', carregando, disabled, texto, ...resto }: PropsDoBotaoDeIcone) {
  return (
    <button
      {...resto}
      type={variante === 'enviar' ? 'submit' : 'button'}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      aria-label={rotulo}
      className={`flex shrink-0 items-center justify-center gap-2 ${texto ? 'h-11 min-w-11' : variante === 'barra' ? 'size-12' : 'size-11'} ${VARIANTES[variante]}`}
    >
      {carregando ? (
        <span aria-hidden="true" className="size-4 rounded-pilula border-2 border-current border-t-transparent motion-safe:animate-spin" />
      ) : (
        <Icone nome={icone} />
      )}
      {texto && <span className="hidden pr-3 text-sm font-bold sm:inline">{texto}</span>}
    </button>
  );
}
