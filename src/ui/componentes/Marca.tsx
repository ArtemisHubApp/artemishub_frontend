import { useTema } from '../../aplicacao/tema/TemaProvider';

interface PropsDaMarca {
  tamanho?: 'grande' | 'media' | 'pequena';
}

const MEDIDAS = {
  grande: { emblema: 48, nome: { largura: 169, altura: 30 } },
  media: { emblema: 40, nome: { largura: 141, altura: 25 } },
  pequena: { emblema: 32, nome: { largura: 113, altura: 20 } },
} as const;

const PASTA = `${import.meta.env.BASE_URL}marca/`;

/**
 * Logo do site: o emblema é decorativo e o nome diz "Artemis Hub". No escuro, as mesmas peças em versão clara
 * (o creme no lugar do ameixa; o vermelho fica).
 */
export function Marca({ tamanho = 'grande' }: PropsDaMarca) {
  const { tema } = useTema();
  const medida = MEDIDAS[tamanho];
  const sufixo = tema === 'escuro' ? '-escuro' : '';
  return (
    <span className="flex items-center gap-2.5">
      <img src={`${PASTA}emblema${sufixo}.png`} alt="" width={medida.emblema} height={medida.emblema} />
      <img
        src={`${PASTA}nome${sufixo}.png`}
        alt="Artemis Hub"
        width={medida.nome.largura}
        height={medida.nome.altura}
      />
    </span>
  );
}
