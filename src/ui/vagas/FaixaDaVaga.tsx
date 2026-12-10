import type { FaixaDoCargo } from '../../aplicacao/mercado/useFaixasDosCargos';
import { comPreposicao, formatarReais, urlDaFaixaDoCargo, type Recorte } from '../../dominio/mercado';
import { Icone } from '../componentes/Icone';
import { LinkDeTexto } from '../componentes/LinkDeTexto';

interface Props {
  cargo: string;
  cbo: string | null;
  /** O estado pedido: o da vaga ou, se ela for remota no Brasil todo, o do perfil. */
  uf: string;
  faixa: FaixaDoCargo | undefined;
}

function Valores({ recorte, ufUsada }: { recorte: Recorte; ufUsada: string }) {
  const mediana = Math.round(((recorte.p50 - recorte.p25) / (recorte.p75 - recorte.p25 || 1)) * 100);
  return (
    <>
      <span className="text-sm text-texto-suave">Faixa do cargo {comPreposicao(ufUsada)} (RAIS)</span>
      <span className="text-lg font-bold text-texto tabular-nums">
        {formatarReais(recorte.p25)} a {formatarReais(recorte.p75)}
      </span>
      <span aria-hidden="true" className="relative h-2.5 rounded-pilula bg-grafico-trilho">
        <span
          className="absolute -top-0.75 h-4 w-1 -translate-x-1/2 rounded-sm bg-grafico-traco-mediana ring-[1.5px] ring-grafico-contorno-mediana"
          style={{ left: `${mediana}%` }}
        />
      </span>
    </>
  );
}

function Situacao({ cbo, faixa }: Pick<Props, 'cbo' | 'faixa'>) {
  if (cbo && !faixa)
    return (
      <p aria-busy="true" className="text-texto-suave">
        Consultando a RAIS…
      </p>
    );
  if (faixa?.carga === 'falha') return <p className="text-texto-suave">Não deu para consultar a faixa agora.</p>;
  if (cbo && faixa?.carga === 'pronta' && faixa.recorte && faixa.ufUsada)
    return <Valores recorte={faixa.recorte} ufUsada={faixa.ufUsada} />;
  return <p className="text-texto-suave">Faixa do cargo: sem dado na RAIS</p>;
}

/** A faixa do cargo pela RAIS (P25 a P75), com o link para a tela de Salários já preenchida. */
export function FaixaDaVaga({ cargo, cbo, uf, faixa }: Props) {
  return (
    <div className="flex min-w-0 flex-[1_1_17rem] flex-col gap-2 rounded-campo bg-fundo px-4.5 py-4 sm:flex-[0_1_19rem]">
      <Situacao cbo={cbo} faixa={faixa} />
      {cbo && (
        <LinkDeTexto para={urlDaFaixaDoCargo(cbo, uf, cargo)}>
          <span className="inline-flex items-center gap-2">
            Ver a faixa deste cargo
            <Icone nome="seta" tamanho={16} />
          </span>
        </LinkDeTexto>
      )}
    </div>
  );
}
