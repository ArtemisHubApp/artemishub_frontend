import { useEffect, useState } from 'react';
import { usePortaMercado } from '../../aplicacao/mercado/MercadoProvider';
import { useFaixaDeMercado } from '../../aplicacao/mercado/useFaixaDeMercado';
import { usePerfilDaConta } from '../../aplicacao/perfil/PerfilDaConta';
import {
  comArtigo,
  comPreposicao,
  formatarReais,
  lerReais,
  mascararReais,
  type FaixaDeMercado,
  type Ocupacao,
} from '../../dominio/mercado';
import { UFS } from '../../dominio/perfil';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { BarraDeNegociacao } from '../mercado/BarraDeNegociacao';
import { CampoDeCargo } from '../mercado/CampoDeCargo';
import { GraficoDaFaixa } from '../mercado/GraficoDaFaixa';
import { MulheresEHomens } from '../mercado/MulheresEHomens';
import { SeuSalario } from '../mercado/SeuSalario';

const ESTADOS = UFS.filter((uf) => uf.codigo !== 'EX');
const UF_PADRAO = 'SP';

/** Com o cargo do perfil, a primeira ocupação da CBO parecida já vem escolhida; ela troca se quiser. */
function useOcupacaoDoPerfil(cargo: string | null, aoAchar: (ocupacao: Ocupacao) => void) {
  const porta = usePortaMercado();
  useEffect(() => {
    if (!cargo || cargo.trim().length < 2) return;
    const controle = new AbortController();
    porta.buscarOcupacoes(cargo.trim(), controle.signal).then(
      ([primeira]) => {
        if (primeira) aoAchar(primeira);
      },
      () => {},
    );
    return () => controle.abort();
    // Só na abertura: o cargo do perfil não muda nesta tela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [porta, cargo]);
}

/** A aba Salários & Mercado: faixa da RAIS, o salário dela (só no navegador) e o próximo passo. */
export function Mercado() {
  const { estado: perfil } = usePerfilDaConta();
  const dados = perfil.carga === 'pronta' ? perfil.perfil : null;
  const [ocupacao, setOcupacao] = useState<Ocupacao | null>(null);
  const [ufEscolhida, setUf] = useState<string | null>(null);
  const uf = ufEscolhida ?? (dados?.uf && dados.uf !== 'EX' ? dados.uf : UF_PADRAO);
  const [salarioDigitado, setSalarioDigitado] = useState('');
  useOcupacaoDoPerfil(dados?.cargo ?? null, (achada) => setOcupacao((atual) => atual ?? achada));
  const { estado, tentarDeNovo } = useFaixaDeMercado(ocupacao?.familia ?? null, uf);

  return (
    <div className="flex flex-col gap-6">
      <div className="mb-4">
        <TituloDeSecao
          sobretitulo="Inteligência salarial"
          titulo="Seu valor, com dados"
          descricao="Descubra quanto o mercado paga por cargo e estado e vá para qualquer negociação sabendo o seu valor."
        />
      </div>
      <form
        aria-label="O que comparar"
        onSubmit={(evento) => evento.preventDefault()}
        className="grid gap-4 rounded-cartao border border-borda bg-superficie p-5 shadow-cartao sm:grid-cols-[2fr_1fr] sm:px-6"
      >
        <CampoDeCargo escolhida={ocupacao} aoEscolher={setOcupacao} />
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="estado-do-mercado" className="font-bold text-marca">
            Estado
          </label>
          <select
            id="estado-do-mercado"
            value={uf}
            onChange={(evento) => setUf(evento.target.value)}
            className="min-h-12 w-full rounded-campo border border-borda-campo bg-superficie px-3 text-base text-texto"
          >
            {ESTADOS.map((opcao) => (
              <option key={opcao.codigo} value={opcao.codigo}>
                {opcao.rotulo}
              </option>
            ))}
          </select>
        </div>
      </form>
      <section
        aria-labelledby="titulo-faixa"
        className="flex min-w-0 flex-col gap-7 rounded-cartao border border-borda bg-superficie p-5 shadow-cartao sm:p-9"
      >
        <h2 id="titulo-faixa" className="font-titulo text-3xl text-marca">
          Faixa de mercado
        </h2>
        {estado.carga === 'sem-cargo' && <p className="text-texto-suave">Escolha um cargo para ver a faixa.</p>}
        {estado.carga === 'carregando' && (
          <p aria-busy="true" className="text-texto-suave">
            Consultando a RAIS…
          </p>
        )}
        {estado.carga === 'falha' && (
          <FalhaDeConexao mensagem="Não deu para consultar os salários agora." aoTentar={tentarDeNovo} />
        )}
        {estado.carga === 'pronta' && (
          <Faixa
            faixa={estado.faixa}
            ocupacao={ocupacao}
            salarioDigitado={salarioDigitado}
            aoDigitar={(texto) => setSalarioDigitado(mascararReais(texto))}
          />
        )}
      </section>
      <BarraDeNegociacao />
      {estado.carga === 'pronta' && estado.faixa.mulheres && estado.faixa.homens && (
        <div className="flex flex-wrap gap-6">
          <MulheresEHomens mulheres={estado.faixa.mulheres} homens={estado.faixa.homens} />
        </div>
      )}
      <footer className="flex flex-col gap-1.5 border-t border-borda pt-5 text-sm leading-relaxed text-texto-suave">
        <p>
          Fonte: RAIS 2025 (Ministério do Trabalho e Emprego). Só inclui emprego formal do setor privado: PJ, autônomas
          e servidoras públicas ficam de fora.
        </p>
      </footer>
    </div>
  );
}

interface PropsDaFaixa {
  faixa: FaixaDeMercado;
  ocupacao: Ocupacao | null;
  salarioDigitado: string;
  aoDigitar: (texto: string) => void;
}

function Faixa({ faixa, ocupacao, salarioDigitado, aoDigitar }: PropsDaFaixa) {
  const todos = faixa.todos;
  if (!todos || !faixa.ufUsada) {
    return (
      <p className="leading-relaxed">
        Ainda não há vínculos suficientes da RAIS para este cargo, nem no Brasil todo. Tente um cargo parecido.
      </p>
    );
  }
  const nome = ocupacao?.nome ?? faixa.nomeDaFamilia ?? 'Este cargo';
  const caiuParaOBrasil = faixa.ufUsada !== faixa.ufPedida;
  return (
    <>
      <div className="flex flex-col gap-2">
        <p className="text-lg leading-relaxed">
          {nome} {comPreposicao(faixa.ufUsada)}: a mediana é{' '}
          <span className="whitespace-nowrap">{formatarReais(todos.p50)}</span>. Metade ganha entre{' '}
          <strong className="whitespace-nowrap">{formatarReais(todos.p25)}</strong> e{' '}
          <strong className="whitespace-nowrap">{formatarReais(todos.p75)}</strong> de salário bruto. Fonte:{' '}
          {faixa.fonte}.
        </p>
        {caiuParaOBrasil && (
          <p className="text-sm font-bold text-marca">
            Números do Brasil todo: {comArtigo(faixa.ufPedida)} tem poucos vínculos neste cargo.
          </p>
        )}
      </div>
      <GraficoDaFaixa faixa={todos} salario={lerReais(salarioDigitado)} />
      <SeuSalario faixa={todos} texto={salarioDigitado} salario={lerReais(salarioDigitado)} aoDigitar={aoDigitar} />
    </>
  );
}
