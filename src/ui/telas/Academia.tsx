import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useOportunidades } from '../../aplicacao/oportunidades/useOportunidades';
import {
  consultaDaAcademiaDaUrl,
  fechandoEmBreve,
  FILTROS_DE_TIPO,
  FORMATOS,
  gratuitoDaConsulta,
  ordenar,
  PRECOS,
  tiposDaAcademia,
  urlDaConsultaDaAcademia,
  type ConsultaDaAcademia,
  type Formato,
  type Preco,
} from '../../dominio/oportunidades';
import { CartaoDaOportunidade } from '../academia/CartaoDaOportunidade';
import { FolhaDaAcademia } from '../academia/FolhaDaAcademia';
import { InscricoesFechando } from '../academia/InscricoesFechando';
import { SECOES_DOS_FILTROS } from '../academia/opcoes';
import { BotaoFiltros } from '../componentes/BotaoFiltros';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { FiltroSuspenso } from '../componentes/FiltroSuspenso';
import { Pilula } from '../componentes/Pilula';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { useTelaLarga } from '../navegacao/useTelaLarga';
import { alternar } from '../oportunidades/alternar';
import { CarregarMais } from '../oportunidades/CarregarMais';
import { EsqueletoDosCartoes } from '../oportunidades/EsqueletoDosCartoes';

const oportunidades = (n: number) => `${n} ${n === 1 ? 'oportunidade' : 'oportunidades'}`;
const ehPreco = (valor: string): valor is Preco => PRECOS.some((p) => p.codigo === valor);
const ehFormato = (valor: string): valor is Formato => FORMATOS.some((f) => f.codigo === valor);

function Vazio({ consulta }: { consulta: ConsultaDaAcademia }) {
  const [titulo, dica] =
    consulta.tipo === 'salvos'
      ? [
          'Você ainda não salvou nada aqui.',
          'Toque em Salvar num curso, programa, projeto ou evento para encontrá-lo aqui depois.',
        ]
      : consulta.tipo !== 'tudo' || consulta.precos.length || consulta.formatos.length
        ? ['Nada com esses filtros', 'Tire um filtro para ver mais oportunidades.']
        : ['Nenhuma oportunidade aberta agora', 'A lista é atualizada toda semana. Volte em alguns dias.'];
  return (
    <div className="flex flex-col items-start gap-3 rounded-cartao bg-superficie p-6 sm:p-10">
      <h3 className="font-titulo text-3xl text-titulo-marca">{titulo}</h3>
      <p className="text-texto-suave">{dica}</p>
    </div>
  );
}

/** Academia Artemis: cursos, programas, projetos e eventos para mulheres em STEM, de fontes conferidas. */
export function Academia() {
  const [parametros, mudarParametros] = useSearchParams();
  const consulta = consultaDaAcademiaDaUrl(parametros);
  const lista = useOportunidades({
    tipos: tiposDaAcademia(consulta.tipo),
    gratuito: gratuitoDaConsulta(consulta.precos),
    formatos: consulta.formatos,
    salvas: consulta.tipo === 'salvos',
    ordem: 'prazo',
  });
  const telaLarga = useTelaLarga();
  const idDaLista = useId();
  const idDoBreve = useId();
  const [filtrando, setFiltrando] = useState(false);
  const botaoDeFiltros = useRef<HTMLButtonElement>(null);
  const devolverFoco = useRef(false);

  // A folha some ao fechar; o foco volta ao botão que a abriu.
  useEffect(() => {
    if (filtrando || !devolverFoco.current) return;
    devolverFoco.current = false;
    botaoDeFiltros.current?.focus();
  }, [filtrando]);

  const mudar = useCallback(
    (mudanca: Partial<ConsultaDaAcademia>) =>
      mudarParametros(
        (antes) => new URLSearchParams(urlDaConsultaDaAcademia({ ...consultaDaAcademiaDaUrl(antes), ...mudanca })),
        { replace: true },
      ),
    [mudarParametros],
  );

  const escolhidos = [...consulta.precos, ...consulta.formatos];
  const mudarFiltros = (valores: readonly string[]) =>
    mudar({ precos: valores.filter(ehPreco), formatos: valores.filter(ehFormato) });

  function fecharFolha() {
    devolverFoco.current = true;
    setFiltrando(false);
  }

  const agora = new Date();
  const estado = lista.estado;
  const carregadas = estado.carga === 'pronta' ? ordenar(estado.oportunidades, 'prazo', agora) : [];
  // Nos salvos, o que ela tirou sai da lista na hora (e volta se a chamada falhar).
  const visiveis = carregadas.filter((o) => consulta.tipo !== 'salvos' || o.salva);
  const total = estado.carga === 'pronta' ? estado.total - (carregadas.length - visiveis.length) : null;
  const fechando = fechandoEmBreve(visiveis, agora);

  return (
    <div className="flex flex-col gap-8 sm:gap-12">
      <TituloDeSecao
        sobretitulo="Academia Artemis"
        titulo="Aprenda para avançar"
        descricao="Cursos, programas, projetos e eventos para mulheres em STEM, reunidos toda semana para apoiar o próximo passo da sua carreira."
      />

      {fechando.length > 0 && <InscricoesFechando oportunidades={fechando} agora={agora} comSetas={telaLarga} />}

      <section aria-labelledby={idDaLista} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-bold tracking-[0.08em] text-acao-texto uppercase">Para você</p>
          <h2 id={idDaLista} className="font-titulo text-3xl leading-tight text-titulo-marca sm:text-4xl">
            Todas as oportunidades
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label="Tipo"
            className="flex min-w-0 flex-1 flex-nowrap gap-2.5 overflow-x-auto py-0.5 [scrollbar-width:none] lg:flex-wrap"
          >
            {FILTROS_DE_TIPO.map(({ codigo, rotulo }) => (
              <Pilula key={codigo} ligada={consulta.tipo === codigo} aoClicar={() => mudar({ tipo: codigo })}>
                {rotulo}
              </Pilula>
            ))}
          </div>
          {telaLarga ? (
            <FiltroSuspenso
              rotulo="Filtros"
              secoes={SECOES_DOS_FILTROS}
              escolhidos={escolhidos}
              aoMudar={mudarFiltros}
              alinhar="direita"
            />
          ) : (
            <BotaoFiltros ref={botaoDeFiltros} ligados={escolhidos.length} aoAbrir={() => setFiltrando(true)} />
          )}
        </div>
        <p role="status" aria-label="Total de oportunidades" className="text-lg empty:hidden">
          {total === null ? '' : oportunidades(total)}
        </p>
        <p role="status" className="font-bold text-acao-texto empty:sr-only">
          {lista.erroAoSalvar ? 'Não deu para salvar. Tente de novo.' : ''}
        </p>
        {estado.carga === 'carregando' && <EsqueletoDosCartoes />}
        {estado.carga === 'falha' && (
          <FalhaDeConexao mensagem="Não deu para carregar as oportunidades." aoTentar={lista.tentarDeNovo} />
        )}
        {estado.carga === 'pronta' && visiveis.length === 0 && <Vazio consulta={consulta} />}
        {visiveis.length > 0 && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(20rem,100%),1fr))] gap-5">
            {visiveis.map((o) => (
              <CartaoDaOportunidade key={o.id} oportunidade={o} agora={agora} aoSalvar={() => lista.salvar(o)} />
            ))}
          </div>
        )}
        {estado.carga === 'pronta' && estado.proximo && (
          <CarregarMais
            carregando={estado.carregandoMais}
            falhou={estado.falhaAoCarregarMais}
            aoCarregar={lista.carregarMais}
          />
        )}
      </section>

      <section
        aria-labelledby={idDoBreve}
        className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-cartao border-2 border-dashed border-faixa-meio px-6 py-6 sm:px-7"
      >
        <h2 id={idDoBreve} className="font-titulo text-2xl text-titulo-marca">
          Em breve: mentoria
        </h2>
        <p className="flex-[1_1_17.5rem] leading-snug">
          Conversas com mulheres que já chegaram aonde você quer chegar.
        </p>
      </section>

      <footer className="flex flex-col gap-1.5 border-t border-borda pt-5 text-sm leading-relaxed text-texto-suave">
        <p>
          Reunimos as oportunidades toda semana, só de fontes aprovadas pela equipe. A inscrição acontece no site de
          quem oferece.
        </p>
      </footer>

      {filtrando && !telaLarga && (
        <FolhaDaAcademia
          escolhidos={escolhidos}
          total={total}
          aoAlternar={(valor) => mudarFiltros(alternar(escolhidos, valor))}
          aoLimpar={() => mudar({ precos: [], formatos: [] })}
          aoFechar={fecharFolha}
        />
      )}
    </div>
  );
}
