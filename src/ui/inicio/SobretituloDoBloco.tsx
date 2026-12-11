/** A página de origem do bloco, em caixa alta, igual ao "Roadmap de carreira". */
export function SobretituloDoBloco({ texto }: { texto: string }) {
  return <p className="text-xs font-extrabold tracking-widest text-acao-texto uppercase">{texto}</p>;
}
