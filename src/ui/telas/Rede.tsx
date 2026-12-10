import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { usePerfilDaConta } from '../../aplicacao/perfil/PerfilDaConta';
import type { NovaPublicacao as Nova } from '../../aplicacao/rede/PortaRede';
import { useAtualizacaoPeriodica } from '../../aplicacao/rede/useAtualizacaoPeriodica';
import { useFeed } from '../../aplicacao/rede/useFeed';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { AREAS } from '../../dominio/perfil';
import { filtroDaUrl, rotuloDoTema, TAMANHO_DA_BUSCA, urlDoFiltro, type Filtro } from '../../dominio/rede';
import { Botao } from '../componentes/Botao';
import { CampoDeBusca } from '../componentes/CampoDeBusca';
import { Icone } from '../componentes/Icone';
import { Toast } from '../componentes/Toast';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { useTelaLarga } from '../navegacao/useTelaLarga';
import { FiltrosDaRede } from '../rede/FiltrosDaRede';
import { LateralDaRede } from '../rede/LateralDaRede';
import { NovaPublicacao } from '../rede/NovaPublicacao';
import { Publicacao } from '../rede/Publicacao';

/** A primeira área do perfil, como as outras a veem; "ainda estou descobrindo" não conta. */
function useAreaDoPerfil(): string | null {
  const { estado } = usePerfilDaConta();
  if (estado.carga !== 'pronta') return null;
  const codigo = estado.perfil.areas.find((area) => area !== 'descobrindo');
  return AREAS.find((opcao) => opcao.codigo === codigo)?.rotulo ?? null;
}

function Esqueleto() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-5">
      {[0, 1, 2].map((n) => (
        <div key={n} className="h-44 rounded-cartao bg-superficie-suave motion-safe:animate-pulse" />
      ))}
    </div>
  );
}

/** A aba Rede Artemis: feed com filtros, nova publicação, curtidas, comentários e salvas. */
export function Rede() {
  const [parametros, mudarParametros] = useSearchParams();
  const navegar = useNavigate();
  const filtro = filtroDaUrl(parametros);
  const feed = useFeed(filtro);
  const telaLarga = useTelaLarga();
  const { usuaria } = useSessao();
  const area = useAreaDoPerfil();
  const [criando, setCriando] = useState(false);
  const [aviso, setAviso] = useState('');
  const botaoCriar = useRef<HTMLButtonElement>(null);
  const devolverFoco = useRef(false);

  // O botão só volta à tela depois que o formulário fecha: o foco vai para ele em seguida.
  useEffect(() => {
    if (criando || !devolverFoco.current) return;
    devolverFoco.current = false;
    botaoCriar.current?.focus();
  }, [criando]);

  // Trocar de tag mantém a busca.
  const buscaAtual = filtro.busca;
  const escolher = useCallback(
    (novo: Filtro) => navegar(urlDoFiltro({ ...novo, busca: buscaAtual })),
    [navegar, buscaAtual],
  );
  // A busca chega 300 ms depois: muda só ?busca= da URL daquela hora, sem mexer na tag.
  const buscar = useCallback(
    (busca: string) =>
      mudarParametros(
        (antes) => {
          const depois = new URLSearchParams(urlDoFiltro({ ...filtroDaUrl(antes), busca }).split('?')[1] ?? '');
          return depois;
        },
        { replace: true },
      ),
    [mudarParametros],
  );

  function abrirCriacao() {
    setCriando(true);
    setAviso('');
  }

  function fecharCriacao() {
    devolverFoco.current = true;
    setCriando(false);
  }

  async function publicar(nova: Nova) {
    await feed.publicar(nova);
    devolverFoco.current = true;
    setCriando(false);
    setAviso('Publicação feita.');
    // Vai para o tema dela, sem busca, para a publicação aparecer no topo.
    navegar(urlDoFiltro({ tipo: 'tema', tema: nova.tema }));
  }

  const fecharAviso = useCallback(() => setAviso(''), []);
  const estado = feed.estado;
  useAtualizacaoPeriodica(feed.atualizar, estado.carga === 'pronta');
  // Em Salvas, a que ela tirou das salvas sai da lista na hora (e volta se a chamada falhar).
  const visiveis =
    estado.carga === 'pronta' ? estado.publicacoes.filter((p) => filtro.tipo !== 'salvas' || p.salva) : [];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-6">
        <TituloDeSecao
          sobretitulo="Rede Artemis"
          titulo="Juntas, a gente vai mais longe"
          descricao="Conte o que deu certo, pergunte o que ainda não sabe e ajude outra mulher a dar o próximo passo."
        />
        <div className="flex items-center gap-3">
          <CampoDeBusca
            rotulo="Buscar na Rede"
            valor={filtro.busca}
            aoBuscar={buscar}
            tamanhoMaximo={TAMANHO_DA_BUSCA}
          />
          {telaLarga ? (
            !criando && (
              <Botao ref={botaoCriar} onClick={abrirCriacao}>
                Criar publicação
              </Botao>
            )
          ) : (
            <button
              ref={botaoCriar}
              type="button"
              aria-label="Criar publicação"
              onClick={abrirCriacao}
              className="grid size-12 shrink-0 place-items-center rounded-pilula bg-acao text-texto-sobre-acao shadow-cartao hover:bg-marca-escura"
            >
              <Icone nome="mais" tamanho={24} />
            </button>
          )}
        </div>
        <FiltrosDaRede filtro={filtro} aoEscolher={escolher} />
        {criando && usuaria && (
          <NovaPublicacao
            apelido={usuaria.nome}
            area={area}
            temaInicial={filtro.tipo === 'tema' ? filtro.tema : null}
            aoPublicar={publicar}
            aoCancelar={fecharCriacao}
          />
        )}
        <p role="status" className="font-bold text-acao-texto empty:sr-only">
          {feed.erroAoSalvar ? 'Não deu para salvar. Tente de novo.' : ''}
        </p>
        <Toast mensagem={aviso} aoFechar={fecharAviso} />
        {estado.carga === 'pronta' && feed.quantasNovas > 0 && (
          <div role="status">
            <Botao variante="contorno" onClick={feed.mostrarNovas}>
              {feed.quantasNovas === 1 ? 'Ver 1 nova publicação' : `Ver ${feed.quantasNovas} novas publicações`}
            </Botao>
          </div>
        )}
        {estado.carga === 'carregando' && <Esqueleto />}
        {estado.carga === 'falha' && (
          <FalhaDeConexao mensagem="Não deu para carregar a Rede." aoTentar={feed.tentarDeNovo} />
        )}
        {estado.carga === 'pronta' && visiveis.length === 0 && (
          <div className="flex flex-col items-start gap-3 rounded-cartao bg-superficie-suave p-6">
            <p className="font-titulo text-2xl text-titulo-marca">
              {filtro.busca
                ? `Nada sobre “${filtro.busca}” ainda.`
                : filtro.tipo === 'salvas'
                  ? 'Você ainda não salvou nenhuma publicação.'
                  : filtro.tipo === 'tema'
                    ? `Ainda não há publicações em ${rotuloDoTema(filtro.tema)}.`
                    : 'Ainda não há publicações.'}
            </p>
            <p className="text-texto-suave">
              {filtro.busca
                ? 'Que tal perguntar?'
                : filtro.tipo === 'salvas'
                  ? 'Toque no marcador de uma publicação para encontrá-la aqui depois.'
                  : 'Que tal abrir a conversa?'}
            </p>
            {(filtro.busca || filtro.tipo !== 'salvas') && !criando && (
              <Botao onClick={abrirCriacao}>Criar publicação</Botao>
            )}
          </div>
        )}
        {visiveis.length > 0 && (
          <div className="flex flex-col gap-5">
            {visiveis.map((p) => (
              <Publicacao
                key={p.id}
                publicacao={p}
                aoCurtir={() => feed.curtir(p)}
                aoSalvar={() => feed.salvar(p)}
                aoExcluir={() => feed.excluir(p.id)}
                aoMudarComentarios={(total) => feed.mudarComentarios(p.id, total)}
                aoSumir={() => {
                  feed.tirar(p.id);
                  setAviso('Essa publicação foi excluída.');
                }}
              />
            ))}
          </div>
        )}
        {estado.carga === 'pronta' && estado.proximo && (
          <div className="flex flex-col items-center gap-3">
            <Botao variante="contorno" carregando={estado.carregandoMais} onClick={feed.carregarMais}>
              Carregar mais
            </Botao>
            {estado.falhaAoCarregarMais && (
              <p role="alert" className="font-bold text-erro">
                Não deu para carregar mais. Tente de novo.
              </p>
            )}
          </div>
        )}
      </div>
      <LateralDaRede />
    </div>
  );
}
