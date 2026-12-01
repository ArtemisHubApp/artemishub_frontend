/** A linha acima do título do Início: "Bom dia, <nome>", em peso médio para não disputar com o título. */
export function Saudacao({ texto }: { texto: string }) {
  return <p className="text-lg font-medium wrap-anywhere text-marca">{texto}</p>;
}
