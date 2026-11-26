interface PropsDaMarca {
  tamanho?: 'grande' | 'pequena';
}

const MEDIDAS = {
  grande: { emblema: 48, nome: { largura: 169, altura: 30 } },
  pequena: { emblema: 32, nome: { largura: 113, altura: 20 } },
} as const;

/** Logo do site: o emblema é decorativo e o nome "artemis.HUB" dá o texto alternativo. */
export function Marca({ tamanho = 'grande' }: PropsDaMarca) {
  const medida = MEDIDAS[tamanho];
  return (
    <span className="flex items-center gap-2.5">
      <img src="/marca/emblema.png" alt="" width={medida.emblema} height={medida.emblema} />
      <img src="/marca/nome.png" alt="artemis.HUB" width={medida.nome.largura} height={medida.nome.altura} />
    </span>
  );
}
