import { useTema } from '../../aplicacao/tema/TemaProvider';

interface PropsDaMarca {
  tamanho?: 'grande' | 'media' | 'pequena';
}

const MEDIDAS = {
  grande: { emblema: 48, nome: { largura: 169, altura: 30 }, circulo: 'size-12', texto: 'text-[1.6rem]' },
  media: { emblema: 40, nome: { largura: 141, altura: 25 }, circulo: 'size-10', texto: 'text-[1.35rem]' },
  pequena: { emblema: 32, nome: { largura: 113, altura: 20 }, circulo: 'size-8', texto: 'text-[1.1rem]' },
} as const;

const PASTA = `${import.meta.env.BASE_URL}marca/`;

/**
 * Logo do site: o emblema é decorativo e o nome diz "Artemis Hub". No escuro, enquanto não há logo para fundo escuro,
 * o emblema vai num círculo creme e o nome vem em texto.
 */
export function Marca({ tamanho = 'grande' }: PropsDaMarca) {
  const { tema } = useTema();
  const medida = MEDIDAS[tamanho];
  if (tema === 'escuro') {
    const lado = medida.emblema - 8;
    return (
      <span className="flex items-center gap-2.5">
        <span className={`grid shrink-0 place-items-center rounded-full bg-texto-sobre-acao ${medida.circulo}`}>
          <img src={`${PASTA}emblema.png`} alt="" width={lado} height={lado} />
        </span>
        <span className={`font-titulo leading-none whitespace-nowrap text-titulo ${medida.texto}`}>Artemis Hub</span>
      </span>
    );
  }
  return (
    <span className="flex items-center gap-2.5">
      <img src={`${PASTA}emblema.png`} alt="" width={medida.emblema} height={medida.emblema} />
      <img src={`${PASTA}nome.png`} alt="Artemis Hub" width={medida.nome.largura} height={medida.nome.altura} />
    </span>
  );
}
