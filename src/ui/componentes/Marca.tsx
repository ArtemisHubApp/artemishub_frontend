interface PropsDaMarca {
  tamanho?: 'grande' | 'media' | 'pequena';
}

const MEDIDAS = {
  grande: { emblema: 48, nome: { largura: 169, altura: 30 } },
  media: { emblema: 40, nome: { largura: 141, altura: 25 } },
  pequena: { emblema: 32, nome: { largura: 113, altura: 20 } },
} as const;

const PASTA = `${import.meta.env.BASE_URL}marca/`;

/** Logo do site: o emblema é decorativo e a imagem do nome dá o texto alternativo. */
export function Marca({ tamanho = 'grande' }: PropsDaMarca) {
  const medida = MEDIDAS[tamanho];
  return (
    <span className="flex items-center gap-2.5">
      <img src={`${PASTA}emblema.png`} alt="" width={medida.emblema} height={medida.emblema} />
      <img src={`${PASTA}nome.png`} alt="Artemis Hub" width={medida.nome.largura} height={medida.nome.altura} />
    </span>
  );
}
