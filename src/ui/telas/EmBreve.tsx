import { CAMINHO_DO_ORACULO } from '../navegacao/abas';
import { BotaoLink } from '../componentes/Botao';
import { Cartao } from '../componentes/Cartao';
import { TituloDeSecao } from '../componentes/TituloDeSecao';

interface PropsDoEmBreve {
  nome: string;
}

/** Aba que ainda não existe: diz isso e leva ao Oráculo, a única aba pronta. */
export function EmBreve({ nome }: PropsDoEmBreve) {
  return (
    <Cartao>
      <TituloDeSecao titulo={nome} />
      <p className="leading-relaxed">Esta área ainda está em construção.</p>
      <BotaoLink para={CAMINHO_DO_ORACULO}>Conversar no Oráculo de Carreira</BotaoLink>
    </Cartao>
  );
}
