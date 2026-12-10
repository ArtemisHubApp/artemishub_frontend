import { Link } from 'react-router';
import { EXPERIENCIAS, FORMACOES, UFS, type Perfil } from '../../dominio/perfil';
import { CAMINHO_DA_CONTA } from '../navegacao/caminhos';
import { SobretituloDoBloco } from './SobretituloDoBloco';

/** Os dados do perfil que o Início mostra, na ordem; os vazios entram em "Falta". */
export function dadosDoPonto(perfil: Perfil): { rotulo: string; valor: string | null }[] {
  const rotuloDe = <T extends string>(opcoes: readonly { codigo: T; rotulo: string }[], codigo: T | null) =>
    opcoes.find((o) => o.codigo === codigo)?.rotulo ?? null;
  return [
    { rotulo: 'Cargo', valor: perfil.cargo },
    { rotulo: 'Estado', valor: rotuloDe(UFS, perfil.uf) },
    { rotulo: 'Experiência', valor: rotuloDe(EXPERIENCIAS, perfil.experiencia) },
    { rotulo: 'Formação', valor: rotuloDe(FORMACOES, perfil.formacao) },
  ];
}

/** Cargo, estado, experiência e formação, só os preenchidos. Nada preenchido: não aparece. */
export function PontoDePartida({ perfil }: { perfil: Perfil }) {
  const dados = dadosDoPonto(perfil);
  const preenchidos = dados.filter((d) => d.valor);
  if (preenchidos.length === 0) return null;
  const faltam = dados.filter((d) => !d.valor).map((d) => d.rotulo.toLowerCase());
  return (
    <section
      aria-labelledby="titulo-ponto-de-partida"
      className="flex flex-col gap-3 rounded-cartao border border-borda bg-superficie p-5 shadow-cartao ring-1 ring-inset ring-borda-peca sm:p-6"
    >
      <SobretituloDoBloco texto="Seu perfil" />
      <h2 id="titulo-ponto-de-partida" className="font-titulo text-3xl leading-tight text-titulo-marca">
        Seu ponto de partida
      </h2>
      <dl className="flex flex-col gap-2">
        {preenchidos.map(({ rotulo, valor }) => (
          <div key={rotulo} className="flex flex-col">
            <dt className="text-sm font-bold text-texto-suave">{rotulo}</dt>
            <dd className="text-marca">{valor}</dd>
          </div>
        ))}
      </dl>
      {faltam.length > 0 && <p className="text-texto-suave">Falta: {faltam.join(', ')}</p>}
      <Link
        to={CAMINHO_DA_CONTA}
        className="mt-auto inline-flex min-h-11 w-fit items-center font-bold text-acao-texto underline underline-offset-4"
      >
        {faltam.length > 0 ? 'Completar em Minha conta' : 'Ajustar em Minha conta'}
      </Link>
    </section>
  );
}
