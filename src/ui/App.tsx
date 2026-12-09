import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { ConversasDaConta } from '../aplicacao/oraculo/ConversasDaConta';
import { PerfilDaConta } from '../aplicacao/perfil/PerfilDaConta';
import { PlanoDaConta } from '../aplicacao/plano/PlanoDaConta';
import { useSessao } from '../aplicacao/sessao/Sessao';
import { iniciais } from '../dominio/iniciais';
import { Estrutura } from './componentes/Estrutura';
import { CartaoDoAlvo } from './inicio/CartaoDoAlvo';
import { EstruturaPublica } from './componentes/EstruturaPublica';
import { CadastroProvider } from './formularios/Cadastro';
import { LoginProvider } from './formularios/Login';
import {
  ABAS,
  CAMINHO_DA_ACADEMIA,
  CAMINHO_DA_REDE,
  CAMINHO_DAS_VAGAS,
  CAMINHO_DO_INICIO,
  CAMINHO_DO_MERCADO,
  CAMINHO_DO_ORACULO,
} from './navegacao/abas';
import { AvisoDeContaTrocada } from './navegacao/AvisoDeContaTrocada';
import {
  CAMINHO_DA_CONTA,
  CAMINHO_DA_PRIVACIDADE,
  CAMINHO_DE_CRIAR_CONTA,
  CAMINHO_DE_ENTRAR,
  CAMINHO_DO_ONBOARDING,
} from './navegacao/caminhos';
import { ComOnboardingResolvido } from './navegacao/ComOnboardingResolvido';
import { SoComSessao, SoSemSessao } from './navegacao/guardas';
import { useContaDaAba } from './navegacao/useContaDaAba';
import { useTrocaDeTela } from './navegacao/useTrocaDeTela';
import { Conta } from './telas/Conta';
import { CriarConta } from './telas/CriarConta';
import { Academia } from './telas/Academia';
import { EmBreve } from './telas/EmBreve';
import { Mercado } from './telas/Mercado';
import { Entrar } from './telas/Entrar';
import { Inicio } from './telas/Inicio';
import { Onboarding } from './telas/Onboarding';
import { Oraculo } from './telas/Oraculo';
import { Privacidade } from './telas/Privacidade';
import { Rede } from './telas/Rede';
import { Vagas } from './telas/Vagas';

/** Só no desenvolvimento: no build de produção o import some e o catálogo não é gerado. */
const Catalogo = import.meta.env.DEV
  ? lazy(() => import('./catalogo/RotasDoCatalogo').then((modulo) => ({ default: modulo.RotasDoCatalogo })))
  : null;

const TITULOS_SEM_ABA: Record<string, string> = {
  [CAMINHO_DE_ENTRAR]: 'Entrar',
  [CAMINHO_DE_CRIAR_CONTA]: 'Criar conta',
  [CAMINHO_DA_PRIVACIDADE]: 'Aviso de Privacidade',
  [CAMINHO_DA_CONTA]: 'Minha conta',
};

function tituloDe(caminho: string): string {
  const aba = ABAS.find((item) => caminho === item.caminho || caminho.startsWith(`${item.caminho}/`));
  return aba?.nome ?? TITULOS_SEM_ABA[caminho] ?? '';
}

function TelasComAbas() {
  const { pathname } = useLocation();
  const { usuaria } = useSessao();
  // SoComSessao só monta estas telas com a usuária, e monta de novo se a conta mudar.
  const conta = usuaria?.id ?? '';
  useContaDaAba(conta);
  return (
    <ConversasDaConta conta={conta}>
      <PlanoDaConta>
        <Estrutura
          abas={ABAS}
          titulo={tituloDe(pathname)}
          iniciais={iniciais(usuaria?.nome ?? '')}
          cartaoDoMenu={<CartaoDoAlvo />}
        >
          <AvisoDeContaTrocada />
          <Outlet />
        </Estrutura>
      </PlanoDaConta>
    </ConversasDaConta>
  );
}

/** O perfil da conta, para as telas com abas e para o onboarding. */
function ComPerfil() {
  const { usuaria } = useSessao();
  return (
    <PerfilDaConta conta={usuaria?.id ?? ''}>
      <Outlet />
    </PerfilDaConta>
  );
}

function TelasPublicas() {
  return (
    <EstruturaPublica>
      <Outlet />
    </EstruturaPublica>
  );
}

export function App() {
  const { pathname } = useLocation();
  useTrocaDeTela(pathname === CAMINHO_DO_ONBOARDING ? null : tituloDe(pathname));
  return (
    <CadastroProvider>
      <LoginProvider>
        <Routes>
          {Catalogo && (
            <Route
              path="/catalogo/*"
              element={
                <Suspense>
                  <Catalogo />
                </Suspense>
              }
            />
          )}
          <Route element={<TelasPublicas />}>
            <Route path={CAMINHO_DA_PRIVACIDADE} element={<Privacidade />} />
          </Route>
          <Route element={<SoSemSessao />}>
            {/* Entrar e Criar conta escolhem a própria moldura (com ou sem painel de destaques). */}
            <Route path={CAMINHO_DE_ENTRAR} element={<Entrar />} />
            <Route path={CAMINHO_DE_CRIAR_CONTA} element={<CriarConta />} />
          </Route>
          <Route element={<SoComSessao />}>
            <Route element={<ComPerfil />}>
              <Route path={CAMINHO_DO_ONBOARDING} element={<Onboarding />} />
              <Route element={<TelasComAbas />}>
                <Route element={<ComOnboardingResolvido />}>
                  <Route path={CAMINHO_DO_INICIO} element={<Inicio />} />
                  <Route path={`${CAMINHO_DO_ORACULO}/:id?`} element={<Oraculo />} />
                  <Route path={CAMINHO_DA_CONTA} element={<Conta />} />
                  <Route path={CAMINHO_DO_MERCADO} element={<Mercado />} />
                  <Route path={CAMINHO_DAS_VAGAS} element={<Vagas />} />
                  <Route path={CAMINHO_DA_ACADEMIA} element={<Academia />} />
                  <Route path={CAMINHO_DA_REDE} element={<Rede />} />
                  {ABAS.filter((aba) => aba.emBreve).map((aba) => (
                    <Route key={aba.caminho} path={aba.caminho} element={<EmBreve nome={aba.nome} />} />
                  ))}
                </Route>
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to={CAMINHO_DO_INICIO} replace />} />
        </Routes>
      </LoginProvider>
    </CadastroProvider>
  );
}
