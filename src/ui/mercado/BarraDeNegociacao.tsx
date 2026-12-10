import { BotaoLink } from '../componentes/Botao';
import { CAMINHO_DO_ORACULO } from '../navegacao/abas';

const PASSOS = ['Use a mediana como referência', 'Mostre suas entregas em números', 'Ensaie com o Oráculo antes da conversa real'];

/** Do dado para a ação: três passos e o atalho para treinar no Oráculo. */
export function BarraDeNegociacao() {
  return (
    <aside
      aria-labelledby="titulo-negociar"
      className="flex flex-wrap items-center gap-x-7 gap-y-4 rounded-cartao bg-superficie-suave px-5 py-4.5 text-texto sm:pl-7"
    >
      <h2 id="titulo-negociar" className="font-titulo text-[1.375rem] leading-tight text-titulo-marca">
        Negocie com dados
      </h2>
      <ol className="flex flex-[1_1_24rem] flex-wrap gap-x-6 gap-y-3">
        {PASSOS.map((passo, indice) => (
          <li key={passo} className="flex flex-[1_1_9rem] items-baseline gap-2.5">
            <span aria-hidden="true" className="font-titulo text-2xl leading-none text-titulo">
              {indice + 1}
            </span>
            <span className="text-[0.9375rem] leading-snug">{passo}</span>
          </li>
        ))}
      </ol>
      <BotaoLink para={CAMINHO_DO_ORACULO} variante="contorno">
        Treinar a negociação
      </BotaoLink>
    </aside>
  );
}
