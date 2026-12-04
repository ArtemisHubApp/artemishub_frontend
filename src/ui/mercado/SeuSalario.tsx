import { useId } from 'react';
import { veredito, type Percentis } from '../../dominio/mercado';

interface PropsDoSeuSalario {
  faixa: Percentis;
  texto: string;
  salario: number | null;
  aoDigitar: (texto: string) => void;
}

/** O salário fica só nesta tela: não vai para a API, para a URL nem para o armazenamento. */
export function SeuSalario({ faixa, texto, salario, aoDigitar }: PropsDoSeuSalario) {
  const id = useId();
  const resultado = salario === null ? null : veredito(faixa, salario);
  return (
    <div className="flex flex-col gap-3 border-t border-borda pt-5">
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <div className="flex w-full max-w-76 flex-col gap-1.5">
          <label htmlFor={id} className="font-bold text-marca">
            Seu salário bruto mensal <span className="font-normal text-texto-suave">(opcional)</span>
          </label>
          <input
            id={id}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="R$ 0"
            aria-describedby={`${id}-dica`}
            value={texto}
            onChange={(evento) => aoDigitar(evento.target.value)}
            className="min-h-14 w-full rounded-campo border border-borda-campo bg-superficie px-4 text-xl font-bold text-texto"
          />
        </div>
        <div className="flex min-h-14 min-w-0 flex-[1_1_16rem] items-center">
          {resultado ? (
            <p role="status" className="font-titulo text-2xl leading-tight text-marca">
              Você está{' '}
              <mark className="rounded-lg bg-destaque px-2 text-acao [box-decoration-break:clone]">{resultado.destaque}</mark>
              {resultado.resto}
            </p>
          ) : (
            <p role="status" className="leading-relaxed text-texto-suave">
              Informe seu salário para ver em que ponto da faixa você está.
            </p>
          )}
        </div>
      </div>
      <p id={`${id}-dica`} className="text-sm text-texto-suave">
        Não guardamos esse número: ele serve só para esta comparação.
      </p>
    </div>
  );
}
