import { Cartao } from '../componentes/Cartao';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { AbasDoMercado } from '../mercado/AbasDoMercado';

/** A aba Vagas de Salários & Mercado. Provisória: a lista chega com a #47. */
export function Vagas() {
  return (
    <div className="flex flex-col gap-6">
      <TituloDeSecao
        sobretitulo="Vagas para mulheres em STEM"
        titulo="Vagas abertas"
        descricao="Vagas reunidas toda semana de fontes conferidas, cada uma com a faixa salarial do cargo ao lado, para você saber quanto pedir antes de se candidatar."
      />
      <AbasDoMercado />
      <Cartao>
        <p className="leading-relaxed">Esta área ainda está em construção.</p>
      </Cartao>
    </div>
  );
}
