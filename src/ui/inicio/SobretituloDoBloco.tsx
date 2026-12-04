interface Props {
  texto: string;
  /** Sobre o bloco escuro. */
  sobreEscuro?: boolean;
}

/** A página de origem do bloco, em caixa alta, igual ao "Roadmap de carreira". */
export function SobretituloDoBloco({ texto, sobreEscuro = false }: Props) {
  return (
    <p className={`text-xs font-extrabold tracking-widest uppercase ${sobreEscuro ? 'text-destaque' : 'text-acao'}`}>
      {texto}
    </p>
  );
}
