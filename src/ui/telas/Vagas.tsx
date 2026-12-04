import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { chaveDaFaixa, useFaixasDosCargos } from '../../aplicacao/mercado/useFaixasDosCargos';
import { useOportunidades } from '../../aplicacao/oportunidades/useOportunidades';
import { usePerfilDaConta } from '../../aplicacao/perfil/PerfilDaConta';
import { UF_PADRAO } from '../../dominio/mercado';
import {
  consultaDaUrl,
  filtrosLigados,
  ORDENS,
  ordenar,
  resumoDosFiltros,
  semFiltros,
  urlDaConsulta,
  type ConsultaDeVagas,
  type Oportunidade,
  type Ordem,
} from '../../dominio/oportunidades';
import { TAMANHO_DA_BUSCA } from '../../dominio/rede';
import { Botao } from '../componentes/Botao';
import { CampoDeBusca } from '../componentes/CampoDeBusca';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { Icone } from '../componentes/Icone';
import { Seletor } from '../componentes/Seletor';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { AbasDoMercado } from '../mercado/AbasDoMercado';
import { useTelaLarga } from '../navegacao/useTelaLarga';
import { CartaoDaVaga } from '../vagas/CartaoDaVaga';
import { FiltrosDasVagas } from '../vagas/FiltrosDasVagas';
import { FolhaDeFiltros } from '../vagas/FolhaDeFiltros';

const vagas = (n: number) => `${n} ${n === 1 ? 'vaga' : 'vagas'}`;

/** O estado da faixa para vaga remota no Brasil todo: o do perfil, ou o padrão da tela de Salários. */
function useUfDoPerfil(): string {
  const { estado } = usePerfilDaConta();
  const uf = estado.carga === 'pronta' ? estado.perfil.uf : null;
  return uf && uf !== 'EX' ? uf : UF_PADRAO;
}

function Esqueleto() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4">
      {[0, 1, 2].map((n) => (
        <div key={n} className="h-52 rounded-cartao bg-superficie-suave motion-safe:animate-pulse" />
      ))}
    </div>
  );
}

function Vazio({ salvas }: { salvas: boolean }) {
  return (
    <section className="flex flex-col items-start gap-3 rounded-cartao bg-superficie p-6 sm:p-10">
      <h2 className="font-titulo text-3xl text-marca">
        {salvas ? 'Você ainda não salvou nenhuma vaga.' : 'Nenhuma vaga com esses filtros'}
      </h2>
      <p className="text-texto-suave">
        {salvas
          ? 'Toque em Salvar numa vaga para encontrá-la aqui depois.'
          : 'Tire um filtro ou procure em todos os estados.'}
      </p>
    </section>
  );
}

/** A aba Vagas de Salários & Mercado: vagas de STEM com a faixa da RAIS do cargo ao lado. */
export function Vagas() {
  const [parametros, mudarParametros] = useSearchParams();
  const consulta = consultaDaUrl(parametros);
  const lista = useOportunidades({
    tipos: ['vaga'],
    busca: consulta.busca,
    uf: consulta.uf,
    modelos: consulta.modelos,
    niveis: consulta.niveis,
    afirmativa: consulta.afirmativas,
    salvas: consulta.salvas,
    ordem: consulta.ordem,
  });
  const telaLarga = useTelaLarga();
  const ufDoPerfil = useUfDoPerfil();
  const [filtrando, setFiltrando] = useState(false);
  const botaoDeFiltros = useRef<HTMLButtonElement>(null);
  const devolverFoco = useRef(false);

  // A folha some ao fechar; o foco volta ao botão que a abriu.
  useEffect(() => {
    if (filtrando || !devolverFoco.current) return;
    devolverFoco.current = false;
    botaoDeFiltros.current?.focus();
  }, [filtrando]);

  // Muda só o que foi pedido, sobre a URL daquela hora (a busca chega 300 ms depois).
  const mudar = useCallback(
    (mudanca: Partial<ConsultaDeVagas> | ((antes: ConsultaDeVagas) => ConsultaDeVagas)) =>
      mudarParametros(
        (antes) => {
          const atual = consultaDaUrl(antes);
          const nova = typeof mudanca === 'function' ? mudanca(atual) : { ...atual, ...mudanca };
          return new URLSearchParams(urlDaConsulta(nova));
        },
        { replace: true },
      ),
    [mudarParametros],
  );
  const buscar = useCallback((busca: string) => mudar({ busca }), [mudar]);

  function fecharFolha() {
    devolverFoco.current = true;
    setFiltrando(false);
  }

  const agora = new Date();
  const estado = lista.estado;
  const carregadas = estado.carga === 'pronta' ? ordenar(estado.oportunidades, consulta.ordem, agora) : [];
  // Nas salvas, a que ela tirou sai da lista na hora (e volta se a chamada falhar).
  const visiveis = carregadas.filter((v) => !consulta.salvas || v.salva);
  const total = estado.carga === 'pronta' ? estado.total - (carregadas.length - visiveis.length) : null;
  const ligados = filtrosLigados(consulta);
  const resumo = resumoDosFiltros(consulta);
  const ufDaFaixa = (vaga: Oportunidade) => vaga.uf ?? ufDoPerfil;
  const faixas = useFaixasDosCargos(
    visiveis.flatMap((v) => (v.cbo ? [{ familia: v.cbo.slice(0, 4), uf: ufDaFaixa(v) }] : [])),
  );

  return (
    <div className="flex flex-col gap-6">
      <TituloDeSecao
        sobretitulo="Vagas para mulheres em STEM"
        titulo="Vagas abertas"
        descricao="Vagas reunidas toda semana de fontes conferidas, cada uma com a faixa salarial do cargo ao lado, para você saber quanto pedir antes de se candidatar."
      />
      <AbasDoMercado />
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex min-w-0 flex-[1_1_20rem] gap-2">
          <CampoDeBusca
            rotulo="Buscar vagas"
            valor={consulta.busca}
            aoBuscar={buscar}
            tamanhoMaximo={TAMANHO_DA_BUSCA}
          />
          {!telaLarga && (
            <button
              ref={botaoDeFiltros}
              type="button"
              aria-haspopup="dialog"
              aria-label={ligados ? `Filtros, ${ligados} ${ligados === 1 ? 'ligado' : 'ligados'}` : 'Filtros'}
              onClick={() => setFiltrando(true)}
              className="relative grid size-12 shrink-0 place-items-center rounded-campo border border-borda-campo bg-superficie text-marca"
            >
              <Icone nome="filtros" tamanho={22} />
              {ligados > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-pilula bg-acao px-1 text-sm font-bold text-texto-sobre-acao"
                >
                  {ligados}
                </span>
              )}
            </button>
          )}
        </div>
        {telaLarga && <FiltrosDasVagas consulta={consulta} aoMudar={mudar} />}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <p role="status" aria-label="Total de vagas" className="text-lg empty:hidden">
          {total === null ? '' : telaLarga || !resumo ? vagas(total) : `${vagas(total)} · ${resumo}`}
        </p>
        {telaLarga && (
          <div className="w-64">
            <Seletor
              rotulo="Ordenar por"
              opcoes={ORDENS}
              value={consulta.ordem}
              onChange={(evento) => mudar({ ordem: evento.target.value as Ordem })}
            />
          </div>
        )}
      </div>
      <p role="status" className="font-bold text-acao empty:sr-only">
        {lista.erroAoSalvar ? 'Não deu para salvar. Tente de novo.' : ''}
      </p>
      {estado.carga === 'carregando' && <Esqueleto />}
      {estado.carga === 'falha' && (
        <FalhaDeConexao mensagem="Não deu para carregar as vagas." aoTentar={lista.tentarDeNovo} />
      )}
      {estado.carga === 'pronta' && visiveis.length === 0 && <Vazio salvas={consulta.salvas} />}
      {visiveis.length > 0 && (
        <div className="flex flex-col gap-4">
          {visiveis.map((vaga) => (
            <CartaoDaVaga
              key={vaga.id}
              vaga={vaga}
              agora={agora}
              ufDaFaixa={ufDaFaixa(vaga)}
              faixa={
                vaga.cbo ? faixas.get(chaveDaFaixa({ familia: vaga.cbo.slice(0, 4), uf: ufDaFaixa(vaga) })) : undefined
              }
              aoSalvar={() => lista.salvar(vaga)}
            />
          ))}
        </div>
      )}
      {estado.carga === 'pronta' && estado.proximo && (
        <div className="flex flex-col items-center gap-3">
          <Botao variante="contorno" carregando={estado.carregandoMais} onClick={lista.carregarMais}>
            Carregar mais
          </Botao>
          {estado.falhaAoCarregarMais && (
            <p role="alert" className="font-bold text-acao">
              Não deu para carregar mais. Tente de novo.
            </p>
          )}
        </div>
      )}
      <footer className="flex flex-col gap-1.5 border-t border-borda pt-5 text-sm leading-relaxed text-texto-suave">
        <p>
          As vagas vêm de fontes aprovadas pela equipe e são atualizadas toda semana. A candidatura acontece no site de
          quem anunciou.
        </p>
      </footer>
      {filtrando && !telaLarga && (
        <FolhaDeFiltros
          consulta={consulta}
          total={total}
          aoMudar={mudar}
          aoLimpar={() => mudar(semFiltros)}
          aoFechar={fecharFolha}
        />
      )}
    </div>
  );
}
