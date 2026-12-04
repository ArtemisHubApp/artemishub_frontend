import type { ConsultaDeVagas, Modelo, Nivel } from '../../dominio/oportunidades';
import { FiltroSuspenso } from '../componentes/FiltroSuspenso';
import { Pilula } from '../componentes/Pilula';
import { OPCOES_DE_ESTADO, OPCOES_DE_MODELO, OPCOES_DE_NIVEL } from './opcoes';

interface Props {
  consulta: ConsultaDeVagas;
  aoMudar: (mudanca: Partial<ConsultaDeVagas>) => void;
}

/** No computador: estado (escolha única), modelo e nível em filtros suspensos, e as pílulas de ligar. */
export function FiltrosDasVagas({ consulta, aoMudar }: Props) {
  return (
    <div role="group" aria-label="Filtros das vagas" className="flex flex-wrap items-center gap-2.5">
      <FiltroSuspenso
        rotulo="Estado"
        unico
        opcoes={OPCOES_DE_ESTADO}
        escolhidos={consulta.uf ? [consulta.uf] : []}
        aoMudar={([uf]) => aoMudar({ uf })}
      />
      <FiltroSuspenso
        rotulo="Modelo"
        opcoes={OPCOES_DE_MODELO}
        escolhidos={consulta.modelos}
        aoMudar={(modelos) => aoMudar({ modelos: modelos as Modelo[] })}
      />
      <FiltroSuspenso
        rotulo="Nível"
        opcoes={OPCOES_DE_NIVEL}
        escolhidos={consulta.niveis}
        aoMudar={(niveis) => aoMudar({ niveis: niveis as Nivel[] })}
      />
      <Pilula ligada={consulta.afirmativas} aoClicar={() => aoMudar({ afirmativas: !consulta.afirmativas })}>
        Só afirmativas
      </Pilula>
      <Pilula ligada={consulta.salvas} aoClicar={() => aoMudar({ salvas: !consulta.salvas })}>
        Salvas
      </Pilula>
    </div>
  );
}
