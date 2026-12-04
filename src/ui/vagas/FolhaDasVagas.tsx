import { MODELOS, NIVEIS, type ConsultaDeVagas, type Modelo, type Nivel } from '../../dominio/oportunidades';
import { FolhaDeFiltros } from '../componentes/FolhaDeFiltros';
import { Pilula } from '../componentes/Pilula';
import { Seletor } from '../componentes/Seletor';
import { alternar } from '../oportunidades/alternar';
import { OPCOES_DE_ESTADO } from './opcoes';

interface Props {
  consulta: ConsultaDeVagas;
  /** Quantas vagas a lista tem com esses filtros; nulo enquanto carrega. */
  total: number | null;
  aoMudar: (mudanca: Partial<ConsultaDeVagas>) => void;
  aoLimpar: () => void;
  aoFechar: () => void;
}

const ESTADOS_DO_SELETOR = OPCOES_DE_ESTADO.map(({ valor, rotulo }) => ({ codigo: valor, rotulo }));

/** Os filtros das vagas na folha do celular: Estado, Modelo, Nível, afirmativas e salvas. */
export function FolhaDasVagas({ consulta, total, aoMudar, aoLimpar, aoFechar }: Props) {
  return (
    <FolhaDeFiltros
      rotuloDoBotao={total === null ? 'Ver vagas' : `Ver ${total} ${total === 1 ? 'vaga' : 'vagas'}`}
      aoLimpar={aoLimpar}
      aoFechar={aoFechar}
    >
      <Seletor
        rotulo="Estado"
        opcoes={ESTADOS_DO_SELETOR}
        vazio="Todos os estados"
        value={consulta.uf ?? ''}
        onChange={(evento) => aoMudar({ uf: evento.target.value || undefined })}
      />
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 font-bold text-marca">Modelo</legend>
        <div className="flex flex-wrap gap-2.5">
          {MODELOS.map(({ codigo, rotulo }) => (
            <Pilula
              key={codigo}
              ligada={consulta.modelos.includes(codigo)}
              aoClicar={() => aoMudar({ modelos: alternar<Modelo>(consulta.modelos, codigo) })}
            >
              {rotulo}
            </Pilula>
          ))}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 font-bold text-marca">Nível</legend>
        <div className="flex flex-wrap gap-2.5">
          {NIVEIS.map(({ codigo, rotulo }) => (
            <Pilula
              key={codigo}
              ligada={consulta.niveis.includes(codigo)}
              aoClicar={() => aoMudar({ niveis: alternar<Nivel>(consulta.niveis, codigo) })}
            >
              {rotulo}
            </Pilula>
          ))}
        </div>
      </fieldset>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold text-marca">
        <input
          type="checkbox"
          checked={consulta.afirmativas}
          onChange={() => aoMudar({ afirmativas: !consulta.afirmativas })}
          className="size-5.5 accent-acao"
        />
        Só vagas afirmativas para mulheres
      </label>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold text-marca">
        <input
          type="checkbox"
          checked={consulta.salvas}
          onChange={() => aoMudar({ salvas: !consulta.salvas })}
          className="size-5.5 accent-acao"
        />
        Só as vagas que salvei
      </label>
    </FolhaDeFiltros>
  );
}
