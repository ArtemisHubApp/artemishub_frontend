import { FolhaDeFiltros } from '../componentes/FolhaDeFiltros';
import { Pilula } from '../componentes/Pilula';
import { SECOES_DOS_FILTROS } from './opcoes';

interface Props {
  /** Os preços e formatos escolhidos, juntos. */
  escolhidos: readonly string[];
  /** Quantas oportunidades a lista tem com esses filtros; nulo enquanto carrega. */
  total: number | null;
  aoAlternar: (valor: string) => void;
  aoLimpar: () => void;
  aoFechar: () => void;
}

/** Os filtros da Academia na folha do celular: Preço e Formato. */
export function FolhaDaAcademia({ escolhidos, total, aoAlternar, aoLimpar, aoFechar }: Props) {
  const rotulo =
    total === null ? 'Ver oportunidades' : `Ver ${total} ${total === 1 ? 'oportunidade' : 'oportunidades'}`;
  return (
    <FolhaDeFiltros rotuloDoBotao={rotulo} aoLimpar={aoLimpar} aoFechar={aoFechar}>
      {SECOES_DOS_FILTROS.map((secao) => (
        <fieldset key={secao.rotulo} className="flex flex-col gap-2.5">
          <legend className="mb-2.5 font-bold text-marca">{secao.rotulo}</legend>
          <div className="flex flex-wrap gap-2.5">
            {secao.opcoes.map(({ valor, rotulo: nome }) => (
              <Pilula key={valor} ligada={escolhidos.includes(valor)} aoClicar={() => aoAlternar(valor)}>
                {nome}
              </Pilula>
            ))}
          </div>
        </fieldset>
      ))}
    </FolhaDeFiltros>
  );
}
