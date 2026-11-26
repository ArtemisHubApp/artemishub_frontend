import type { ButtonHTMLAttributes, Ref } from 'react';
import { Icone, type NomeDoIcone } from './Icone';

type PropsDoBotaoDeIcone = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'aria-label' | 'className' | 'children'> & {
  /** Nome acessível: o ícone é decorativo. */
  rotulo: string;
  icone: NomeDoIcone;
  ref?: Ref<HTMLButtonElement>;
};

/** Botão só com ícone, de 44 px; nunca envia formulário. */
export function BotaoDeIcone({ rotulo, icone, ...resto }: PropsDoBotaoDeIcone) {
  return (
    <button
      {...resto}
      type="button"
      aria-label={rotulo}
      className="flex size-11 shrink-0 items-center justify-center rounded-campo text-marca hover:bg-fundo"
    >
      <Icone nome={icone} />
    </button>
  );
}
