import { useEffect, useRef, useState } from 'react';
import { usePerfilDaConta } from '../../aplicacao/perfil/PerfilDaConta';
import { usePlano } from '../../aplicacao/plano/PlanoDaConta';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { aoAbrir, estadosDoAlvo, ETAPAS, type EstadoDaEtapa } from '../../dominio/plano';
import { comoChamar, saudacao } from '../../dominio/saudacao';
import { Aviso } from '../componentes/Aviso';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { Saudacao } from '../componentes/Saudacao';
import { BlocoDaRede } from '../inicio/BlocoDaRede';
import { EscolhaDeAlvo, AVISO_DE_FALHA } from '../inicio/EscolhaDeAlvo';
import { LugarNoMercado } from '../inicio/LugarNoMercado';
import { PontoDePartida } from '../inicio/PontoDePartida';
import { Roadmap } from '../inicio/Roadmap';
import { TopoDoAlvo } from '../inicio/TopoDoAlvo';
import { focarTela } from '../navegacao/useTrocaDeTela';
import { CartaoDeRetomar } from '../onboarding/CartaoDeRetomar';

/** Página inicial, na aba "Meus Alvos": o alvo do perfil e o roadmap com o estado de cada etapa. */
export function Inicio() {
  const { usuaria } = useSessao();
  const perfil = usePerfilDaConta();
  const plano = usePlano();
  const [trocando, setTrocando] = useState(false);
  const pronto = perfil.estado.carga === 'pronta' && plano.estado.carga === 'pronta';
  // Ao trocar de tela o foco vai ao h1; sem ele ainda (carregando), fica no conteúdo e passa ao h1 quando ele chega.
  useEffect(() => {
    if (pronto && document.activeElement === document.querySelector('main')) focarTela();
  }, [pronto]);
  // Trocar de alvo ou escolher um tira da tela o botão focado: o foco volta ao título novo.
  const alvoDoPerfil = perfil.estado.carga === 'pronta' ? perfil.estado.perfil.alvo : null;
  const tela = !alvoDoPerfil || trocando ? 'escolha' : alvoDoPerfil;
  const telaAnterior = useRef<string | null>(null);
  useEffect(() => {
    if (!pronto) return;
    if (telaAnterior.current !== null && telaAnterior.current !== tela) focarTela();
    telaAnterior.current = tela;
  }, [pronto, tela]);
  if (!usuaria) return null;
  const ola = `${saudacao(new Date().getHours())}, ${comoChamar(usuaria.nome)}`;

  if (perfil.estado.carga === 'falha' || plano.estado.carga === 'falha') {
    return (
      <div className="flex flex-col items-start gap-5">
        <Saudacao texto={ola} />
        <FalhaDeConexao
          mensagem="Não foi possível carregar o seu início."
          aoTentar={() => {
            void perfil.recarregar();
            void plano.recarregar();
          }}
        />
      </div>
    );
  }
  if (perfil.estado.carga !== 'pronta' || plano.estado.carga !== 'pronta') {
    return (
      <div className="flex flex-col items-start gap-5" aria-busy="true">
        <Saudacao texto={ola} />
        <div aria-hidden="true" className="h-64 w-full rounded-cartao bg-superficie-suave motion-safe:animate-pulse" />
      </div>
    );
  }

  const { perfil: dados } = perfil.estado;
  const { etapas } = plano.estado;
  const alvo = dados.alvo;

  if (!alvo || trocando) {
    return (
      <div className="flex flex-col items-start gap-5">
        <Saudacao texto={ola} />
        <EscolhaDeAlvo perfil={dados} aoEscolher={() => setTrocando(false)} />
        <CartaoDeRetomar />
      </div>
    );
  }

  const estados = estadosDoAlvo(alvo, etapas);
  const mudar = (indice: number, estado: EstadoDaEtapa) => {
    const etapa = ETAPAS[alvo][indice];
    if (etapa) plano.mudar(alvo, etapa, estado);
  };
  const abrir = (indice: number) => {
    const atual = estados[indice] ?? 'nao_iniciada';
    const novo = aoAbrir(atual);
    if (novo !== atual) mudar(indice, novo);
  };

  return (
    <div className="flex flex-col items-start gap-6">
      <TopoDoAlvo
        saudacao={ola}
        alvo={alvo}
        estados={estados}
        aoAbrirEtapa={abrir}
        aoTrocar={() => setTrocando(true)}
      />
      {plano.erroAoSalvar && <Aviso variante="erro">{AVISO_DE_FALHA}</Aviso>}
      <Roadmap alvo={alvo} estados={estados} aoAbrirEtapa={abrir} aoMudar={mudar} />
      <div className="grid w-full gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
        <LugarNoMercado alvo={alvo} perfil={dados} />
        <BlocoDaRede alvo={alvo} />
        <PontoDePartida perfil={dados} />
      </div>
      <CartaoDeRetomar />
    </div>
  );
}
