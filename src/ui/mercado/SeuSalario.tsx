import { Campo } from '../componentes/Campo';
import { veredito, type Percentis } from '../../dominio/mercado';

interface PropsDoSeuSalario {
  faixa: Percentis;
  texto: string;
  salario: number | null;
  aoDigitar: (texto: string) => void;
}

/** O salário fica só nesta tela: não vai para a API, para a URL nem para o armazenamento. */
export function SeuSalario({ faixa, texto, salario, aoDigitar }: PropsDoSeuSalario) {
  const resultado = salario === null ? null : veredito(faixa, salario);
  return (
    <div className="flex flex-col gap-3 border-t border-borda pt-5">
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <div className="w-full max-w-76">
          <Campo
            rotulo={
              <>
                Seu salário bruto mensal <span className="font-normal text-texto-suave">(opcional)</span>
              </>
            }
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="R$ 0"
            dica="Não guardamos esse número: ele serve só para esta comparação."
            value={texto}
            onChange={(evento) => aoDigitar(evento.target.value)}
          />
        </div>
        <div className="flex min-h-14 min-w-0 flex-[1_1_16rem] items-center">
          {resultado ? (
            <p role="status" className="font-titulo text-2xl leading-tight text-titulo-marca">
              Você está{' '}
              <mark className="rounded-lg bg-destaque px-2 text-acao-texto [box-decoration-break:clone]">{resultado.destaque}</mark>
              {resultado.resto}
            </p>
          ) : (
            <p role="status" className="leading-relaxed text-texto-suave">
              Informe seu salário para ver em que ponto da faixa você está.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
