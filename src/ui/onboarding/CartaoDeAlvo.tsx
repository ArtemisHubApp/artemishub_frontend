import { ALVOS, type Alvo } from '../../dominio/perfil';

interface PropsDoCartaoDeAlvo {
  legenda: string;
  selecionado: Alvo | null;
  aoMudar: (alvo: Alvo) => void;
}

/** Os alvos como rádios grandes; o marcado vira ameixa. */
export function CartaoDeAlvo({ legenda, selecionado, aoMudar }: PropsDoCartaoDeAlvo) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{legenda}</legend>
      <div className="flex flex-col gap-3">
        {ALVOS.map((alvo) => (
          <label
            key={alvo.codigo}
            className="flex min-h-14 cursor-pointer items-start gap-3 rounded-cartao border border-borda-campo bg-superficie p-4 lg:gap-4 lg:p-5 text-texto transition-colors duration-(--duracao-estado) ease-(--ease-saida) has-checked:border-marca has-checked:bg-marca has-checked:text-texto-sobre-acao has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-foco"
          >
            <input
              type="radio"
              name="alvo"
              value={alvo.codigo}
              checked={selecionado === alvo.codigo}
              onChange={() => aoMudar(alvo.codigo)}
              className="sr-only"
            />
            <span aria-hidden="true" className="w-7 shrink-0 font-titulo text-xl lg:w-8 lg:text-2xl">
              {alvo.numeral}
            </span>
            <span className="min-w-0 break-words hyphens-auto">
              <span className="block font-titulo text-xl lg:text-2xl">{alvo.rotulo}</span>
              <span className="mt-1 block">{alvo.descricao}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
