import { useFaixaDeMercado } from '../../aplicacao/mercado/useFaixaDeMercado';
import { useOcupacoes } from '../../aplicacao/mercado/useOcupacoes';
import { TEXTOS_DOS_ALVOS } from '../../dominio/alvos';
import { comPreposicao, formatarReais } from '../../dominio/mercado';
import type { Alvo, Perfil } from '../../dominio/perfil';
import { BlocoEscuro } from './BlocoEscuro';

const CONVITE = 'Diga seu cargo e estado para ver quanto o mercado paga e onde o seu salário fica na faixa.';
const CAMINHO_DO_MERCADO = '/mercado';

/** Estado do perfil que a RAIS entende: "moro fora do Brasil" não tem faixa. */
const ufDaRais = (uf: string | null) => (uf && uf !== 'EX' ? uf : null);

/** Só no alvo `valor`: a faixa do cargo no estado dela. Sem dado para mostrar, não aparece. */
function LugarDoValor({ cargo, uf }: { cargo: string; uf: string }) {
  const { ocupacoes, situacao } = useOcupacoes(cargo);
  const ocupacao = ocupacoes[0] ?? null;
  const { estado } = useFaixaDeMercado(ocupacao?.familia ?? null, uf);
  const secao = TEXTOS_DOS_ALVOS.valor.dica.secao;
  const link = { rotulo: TEXTOS_DOS_ALVOS.valor.dica.link, destino: CAMINHO_DO_MERCADO };

  if (situacao === 'ociosa' || situacao === 'buscando')
    return <BlocoEscuro secao={secao} titulo="Seu lugar no mercado" carregando />;
  if (!ocupacao) return null;
  if (estado.carga === 'sem-cargo' || estado.carga === 'carregando') {
    return <BlocoEscuro secao={secao} titulo="Seu lugar no mercado" carregando />;
  }
  if (estado.carga === 'falha') return null;
  const { faixa } = estado;
  if (!faixa.todos || !faixa.ufUsada) return null;
  return (
    <BlocoEscuro secao={secao} titulo="Seu lugar no mercado" link={link}>
      <p className="text-lg leading-snug">
        {ocupacao.nome} {comPreposicao(faixa.ufUsada)}: a mediana é {formatarReais(faixa.todos.p50)}.
      </p>
      <p className="text-texto-suave">
        Metade ganha entre {formatarReais(faixa.todos.p25)} e {formatarReais(faixa.todos.p75)}. Fonte: {faixa.fonte}.
      </p>
    </BlocoEscuro>
  );
}

/** O bloco rosa: o lugar no mercado (alvo `valor`) ou a dica do alvo. */
export function LugarNoMercado({ alvo, perfil }: { alvo: Alvo; perfil: Perfil }) {
  const dica = TEXTOS_DOS_ALVOS[alvo].dica;
  if (alvo !== 'valor') {
    return (
      <BlocoEscuro secao={dica.secao} titulo={dica.titulo} link={{ rotulo: dica.link, destino: dica.destino }}>
        {dica.texto && <p className="leading-relaxed text-texto-suave">{dica.texto}</p>}
      </BlocoEscuro>
    );
  }
  const uf = ufDaRais(perfil.uf);
  // A busca só começa com 2 letras: cargo menor ou só de espaços fica como se não existisse.
  const cargo = perfil.cargo?.trim() ?? '';
  if (cargo.length >= 2 && uf) return <LugarDoValor cargo={cargo} uf={uf} />;
  return (
    <BlocoEscuro
      secao={dica.secao}
      titulo={dica.titulo}
      link={{ rotulo: 'Escolher cargo e estado', destino: CAMINHO_DO_MERCADO }}
    >
      <p className="leading-relaxed text-texto-suave">{CONVITE}</p>
    </BlocoEscuro>
  );
}
