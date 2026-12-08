import { Carrossel, type ItemDoCarrossel } from '../componentes/Carrossel';
import { CarrosselDeslizante } from '../componentes/CarrosselDeslizante';
import { DESTAQUES, type Destaque } from './destaques';
import { MiniTela } from './MiniTelas';

const ROTULO = 'O que você encontra na Artemis';

interface PropsDoPainelDeDestaques {
  /** Celular: carrossel de deslizar, em fundo claro, com os textos curtos. */
  compacto: boolean;
}

function itemDe(destaque: Destaque, compacto: boolean): ItemDoCarrossel {
  // No celular cada destaque é um cartão marca, quase quadrado; no computador o painel já é o fundo.
  const moldura = compacto
    ? 'flex h-full min-h-85 flex-col gap-5 rounded-[2rem] bg-marca p-6 text-texto-sobre-acao'
    : 'flex flex-col gap-6';
  return {
    chave: destaque.chave,
    titulo: destaque.titulo,
    conteudo: (
      <div className={moldura}>
        <div className="flex flex-col gap-3">
          <p className="text-sm font-bold tracking-widest text-destaque uppercase">{destaque.secao}</p>
          <h2 className="font-titulo text-3xl leading-tight font-normal text-texto-sobre-acao">{destaque.titulo}</h2>
          <p className="leading-relaxed text-destaque">{compacto ? destaque.textoCurto : destaque.texto}</p>
        </div>
        <MiniTela chave={destaque.chave} compacta={compacto} />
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
