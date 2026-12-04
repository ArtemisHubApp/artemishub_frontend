import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { deOutraSessao } from '../../aplicacao/oraculo/naContaDaTela';
import { usePerfilDaConta } from '../../aplicacao/perfil/PerfilDaConta';
import { useDadosDeImpacto } from '../../aplicacao/perfil/useDadosDeImpacto';
import { PASSO_DO_RESUMO, PASSO_EXTRA, useOnboarding, type Saida } from '../../aplicacao/perfil/useOnboarding';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import {
  ALVOS,
  AREAS,
  dicaDaArea,
  EXPERIENCIAS,
  FORMACOES,
  lerPedidoDeAlteracao,
  MAXIMO_DE_AREAS,
  PERGUNTAS,
  respondida,
  SITUACOES,
  sugerirOcupacoes,
  TAMANHO_DO_CARGO,
  UFS,
  type Perfil,
} from '../../dominio/perfil';
import { comoChamar } from '../../dominio/saudacao';
import { AvisoAnunciado } from '../componentes/AvisoAnunciado';
import { Campo } from '../componentes/Campo';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { Opcoes } from '../componentes/Opcoes';
import { CAMINHO_DO_INICIO } from '../navegacao/abas';
import { AvisoDeContaTrocada } from '../navegacao/AvisoDeContaTrocada';
import { CAMINHO_DA_CONTA } from '../navegacao/caminhos';
import { focarTela, tituloDaPagina } from '../navegacao/useTrocaDeTela';
import { BoasVindas } from '../onboarding/BoasVindas';
import { CartaoDeAlvo } from '../onboarding/CartaoDeAlvo';
import { EstruturaDoOnboarding } from '../onboarding/EstruturaDoOnboarding';
import { PassoDaPergunta } from '../onboarding/PassoDaPergunta';
import { PassoExtra } from '../onboarding/PassoExtra';
import { Resumo } from '../onboarding/Resumo';

function tituloDoPasso(passo: number): string {
  if (passo >= 1 && passo <= 6) return `Pergunta ${passo} de 6`;
  if (passo === PASSO_EXTRA) return 'Extra, opcional';
  if (passo === PASSO_DO_RESUMO) return 'Seu ponto de partida';
  return 'Boas-vindas';
}

function Respostas({
  passo,
  rascunho,
  mudar,
}: {
  passo: number;
  rascunho: Perfil;
  mudar: (parcial: Partial<Perfil>) => void;
}) {
  const pergunta = PERGUNTAS[passo - 1];
  const legenda = pergunta?.titulo ?? '';
  switch (passo) {
    case 1:
      return (
        <Opcoes
          legenda={legenda}
          legendaEscondida
          dica={pergunta?.dica}
          opcoes={SITUACOES}
          selecionadas={rascunho.situacao}
          multipla
          nome="situacao"
          aoMudar={(situacao) => mudar({ situacao })}
        />
      );
    case 2:
      return (
        <Opcoes
          legenda={legenda}
          legendaEscondida
          dica={pergunta?.dica}
          opcoes={FORMACOES}
          selecionadas={rascunho.formacao ? [rascunho.formacao] : []}
          multipla={false}
          nome="formacao"
          aoMudar={([formacao]) => mudar({ formacao: formacao ?? null })}
        />
      );
    case 3:
      return <AreaECargo rascunho={rascunho} mudar={mudar} legenda={legenda} />;
    case 4:
      return (
        <Opcoes
          legenda={legenda}
          legendaEscondida
          dica={pergunta?.dica}
          opcoes={EXPERIENCIAS}
          selecionadas={rascunho.experiencia ? [rascunho.experiencia] : []}
          multipla={false}
          nome="experiencia"
          aoMudar={([experiencia]) => mudar({ experiencia: experiencia ?? null })}
        />
      );
    case 5:
      return (
        <div className="flex flex-col gap-2">
          <label htmlFor="uf" className="font-bold">
            Estado
          </label>
          <select
            id="uf"
            value={rascunho.uf ?? ''}
            onChange={(evento) => mudar({ uf: evento.target.value || null })}
            aria-describedby="dica-uf"
            className="min-h-14 rounded-campo border border-borda-campo bg-superficie px-4 text-base text-texto"
          >
            <option value="">Escolha o estado</option>
            {UFS.map((uf) => (
              <option key={uf.codigo} value={uf.codigo}>
                {uf.rotulo}
              </option>
            ))}
          </select>
          <p id="dica-uf" className="text-sm text-texto-suave">
            {pergunta?.dica}
          </p>
        </div>
      );
    case 6: {
      const escolhido = ALVOS.find((alvo) => alvo.codigo === rascunho.alvo);
      return (
        <>
          <CartaoDeAlvo legenda={legenda} selecionado={rascunho.alvo} aoMudar={(alvo) => mudar({ alvo })} />
          <AvisoAnunciado texto={escolhido?.mensagem} />
        </>
      );
    }
    default:
      return null;
  }
}

function AreaECargo({
  rascunho,
  mudar,
  legenda,
}: {
  rascunho: Perfil;
  mudar: (parcial: Partial<Perfil>) => void;
  legenda: string;
}) {
  const cargo = rascunho.cargo ?? '';
  const sugestoes = sugerirOcupacoes(cargo);
  return (
    <>
      <Opcoes
        legenda={legenda}
        legendaEscondida
        dica={dicaDaArea(rascunho)}
        opcoes={AREAS}
        selecionadas={rascunho.areas}
        multipla
        maximo={MAXIMO_DE_AREAS}
        nome="areas"
        aoMudar={(areas) => mudar({ areas })}
      />
      <Campo
        rotulo="Cargo atual ou que você busca (opcional)"
        dica="Ex.: analista de dados. Ligamos à lista oficial de ocupações (CBO) para comparar salários."
        value={cargo}
        maxLength={TAMANHO_DO_CARGO}
        autoComplete="organization-title"
        onChange={(evento) => mudar({ cargo: evento.target.value })}
      />
      {sugestoes.length > 0 && (
        <ul aria-label="Sugestões de cargo" className="flex flex-wrap gap-2">
          {sugestoes.map((sugestao) => (
            <li key={sugestao}>
              <button
                type="button"
                onClick={() => mudar({ cargo: sugestao })}
                className="min-h-11 rounded-pilula border border-borda-campo bg-superficie px-4 text-texto"
              >
                {sugestao}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Fluxo({ perfil }: { perfil: Perfil }) {
  const navegar = useNavigate();
  const { search } = useLocation();
  const { usuaria } = useSessao();
  const [inicio] = useState(() => lerPedidoDeAlteracao(search));
  const impacto = useDadosDeImpacto();
  const fluxo = useOnboarding(perfil, inicio, (destino: Saida) =>
    navegar(destino === 'conta' ? CAMINHO_DA_CONTA : CAMINHO_DO_INICIO),
  );
  const { passo, rascunho, revisando, enviando, falha } = fluxo;
  const primeiroPasso = useRef(true);

  useEffect(() => {
    document.title = tituloDaPagina(tituloDoPasso(passo));
    if (primeiroPasso.current) {
      primeiroPasso.current = false;
      return;
    }
    focarTela();
  }, [passo]);

  const nome = comoChamar(usuaria?.nome ?? '');
  const sair = inicio.voltarParaConta ? undefined : () => void fluxo.terminarDepois();

  if (passo === 0) {
    return (
      <EstruturaDoOnboarding>
        <BoasVindas nome={nome} aoComecar={fluxo.comecar} aoDeixarParaDepois={() => void fluxo.terminarDepois()} />
      </EstruturaDoOnboarding>
    );
  }

  if (passo === PASSO_EXTRA) {
    return (
      <EstruturaDoOnboarding aoTerminarDepois={sair}>
        <AvisoDeContaTrocada />
        <PassoExtra
          impacto={impacto}
          aoSeguir={fluxo.aposOExtra}
          rotuloDePular={inicio.voltarParaConta ? 'Voltar para Minha conta' : 'Pular esta parte'}
        />
      </EstruturaDoOnboarding>
    );
  }

  if (passo === PASSO_DO_RESUMO) {
    const compartilhado = impacto.estado.carga === 'pronta' ? impacto.estado.guardado.compartilhado : null;
    return (
      <EstruturaDoOnboarding>
        <AvisoDeContaTrocada />
        <Resumo
          nome={nome}
          perfil={fluxo.confirmado}
          impactoCompartilhado={compartilhado}
          carregando={enviando}
          aoAlterar={fluxo.irPara}
          aoConcluir={() => void fluxo.concluir()}
        />
        {falha !== null && !deOutraSessao(falha) && (
          <FalhaDeConexao mensagem="Não foi possível salvar agora." aoTentar={() => void fluxo.concluir()} />
        )}
      </EstruturaDoOnboarding>
    );
  }

  const pergunta = PERGUNTAS[passo - 1];
  if (!pergunta) return null;
  const tem = respondida(rascunho, passo);
  let rotulo = 'Continuar';
  if (inicio.voltarParaConta) rotulo = 'Salvar';
  else if (revisando) rotulo = 'Salvar e voltar ao resumo';
  else if (passo === 6) rotulo = 'Quase lá';
  if (!tem && !inicio.voltarParaConta && !revisando) rotulo = 'Pular esta pergunta';

  return (
    <EstruturaDoOnboarding aoTerminarDepois={sair}>
      <AvisoDeContaTrocada />
      <PassoDaPergunta
        key={passo}
        pergunta={pergunta}
        acertou={passo === 6 && rascunho.alvo !== null}
        rotuloDoBotao={rotulo}
        carregando={enviando}
        aoContinuar={() => void (tem || revisando || inicio.voltarParaConta ? fluxo.continuar() : fluxo.pular())}
        aoVoltar={fluxo.voltar}
        falha={
          falha !== null && !deOutraSessao(falha) ? (
            <FalhaDeConexao
              mensagem="Não foi possível salvar sua resposta agora. Ela continua marcada."
              aoTentar={() => void fluxo.continuar()}
            />
          ) : null
        }
      >
        <Respostas passo={passo} rascunho={rascunho} mudar={fluxo.mudar} />
      </PassoDaPergunta>
    </EstruturaDoOnboarding>
  );
}

/** `/boas-vindas`: o onboarding, em moldura própria. */
export function Onboarding() {
  const { estado, recarregar } = usePerfilDaConta();
  if (estado.carga === 'pronta') return <Fluxo perfil={estado.perfil} />;
  return (
    <EstruturaDoOnboarding>
      <h1 tabIndex={-1} className="sr-only">
        Boas-vindas
      </h1>
      {estado.carga === 'carregando' ? (
        <p className="text-texto-suave">Carregando…</p>
      ) : (
        <FalhaDeConexao mensagem="Não foi possível abrir suas respostas agora." aoTentar={() => void recarregar()} />
      )}
    </EstruturaDoOnboarding>
  );
}
