import { Carrossel, type ItemDoCarrossel } from '../componentes/Carrossel';
import { CarrosselDeslizante } from '../componentes/CarrosselDeslizante';
import { DESTAQUES, type Destaque } from './destaques';
import { MiniTela } from './MiniTelas';

const ROTULO = 'O que você encontra na Artemis';

interface PropsDoPainelDeDestaques {
  /** Celular: carrossel de deslizar, em fundo claro, com os textos curtos. */
  compacto: boolean;
}

/**
 * Medidas dos quadros 21 (computador) e 22 (celular). No celular cada destaque é um cartão marca de 330 × 340 px;
 * no computador o painel já é o fundo, e a mini tela fica centrada no espaço que sobra abaixo do texto.
 */
function itemDe(destaque: Destaque, compacto: boolean): ItemDoCarrossel {
  const moldura = compacto
    ? 'relative flex h-full min-h-85 flex-col gap-2 rounded-[1.75rem] bg-marca-escura px-5 py-5.5 text-texto-sobre-acao [--exemplo-lado:1.25rem] [--exemplo-topo:1.25rem]'
    : 'relative flex flex-1 flex-col gap-8 [--exemplo-lado:0px] [--exemplo-topo:0px]';
  return {
    chave: destaque.chave,
    titulo: destaque.titulo,
    conteudo: (
      <div className={moldura}>
        <div className={`flex flex-col ${compacto ? 'gap-2' : 'max-w-130 gap-3.5'}`}>
          <p className="pr-24 text-sm font-bold text-texto-sobre-marca-suave">{destaque.secao}</p>
          <h2
            className={`font-titulo font-normal text-balance text-texto-sobre-acao ${compacto ? 'text-[1.625rem] leading-[1.05]' : 'text-5xl leading-[1.02]'}`}
          >
            {destaque.titulo}
          </h2>
          <p className={`text-texto-sobre-marca-suave ${compacto ? 'text-[0.9375rem] leading-[1.45]' : 'text-lg leading-[1.55]'}`}>
            {compacto ? destaque.textoCurto : destaque.texto}
          </p>
        </div>
        <div className={compacto ? 'mt-auto' : 'flex flex-1 items-center'}>
          <MiniTela chave={destaque.chave} compacta={compacto} />
        </div>
      </div>
    ),
  };
}

/** Os quatro destaques da Artemis no carrossel que cabe na tela: o de setas (computador) ou o de deslizar (celular). */
export function PainelDeDestaques({ compacto }: PropsDoPainelDeDestaques) {
  const itens = DESTAQUES.map((destaque) => itemDe(destaque, compacto));
  return compacto ? (
    <CarrosselDeslizante rotulo={ROTULO} itens={itens} />
  ) : (
    <Carrossel rotulo={ROTULO} rotuloVisivel itens={itens} />
  );
}
