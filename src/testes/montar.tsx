import { render } from '@testing-library/react';
import { StrictMode } from 'react';
import { MemoryRouter, useLocation, useNavigate, type NavigateFunction } from 'react-router';
import { criarApi } from '../adaptadores/api/cliente';
import { criarConversasHttp } from '../adaptadores/conversasHttp';
import { criarCurriculoHttp } from '../adaptadores/curriculoHttp';
import { criarMercadoHttp } from '../adaptadores/mercadoHttp';
import { criarOportunidadesHttp } from '../adaptadores/oportunidadesHttp';
import { criarPerfilHttp } from '../adaptadores/perfilHttp';
import { criarPlanoHttp } from '../adaptadores/planoHttp';
import { criarRedeHttp } from '../adaptadores/redeHttp';
import { criarSessaoHttp } from '../adaptadores/sessaoHttp';
import { criarTemaNoNavegador } from '../adaptadores/temaNoNavegador';
import { MercadoProvider } from '../aplicacao/mercado/MercadoProvider';
import { OportunidadesProvider } from '../aplicacao/oportunidades/OportunidadesProvider';
import { OraculoProvider } from '../aplicacao/oraculo/OraculoProvider';
import { PerfilProvider } from '../aplicacao/perfil/PerfilProvider';
import { PlanoProvider } from '../aplicacao/plano/PlanoProvider';
import { RedeProvider } from '../aplicacao/rede/RedeProvider';
import { SessaoProvider, useSessao } from '../aplicacao/sessao/Sessao';
import { TemaProvider } from '../aplicacao/tema/TemaProvider';
import { App } from '../ui/App';

interface Observado {
  sessao: ReturnType<typeof useSessao>;
  estadoDaRota: unknown;
  endereco: string;
  navegar: NavigateFunction;
}

/**
 * Dá ao teste a sessão e o que o roteador põe no histórico: com MemoryRouter, `window.history.state`
 * não vê nada.
 */
function Sonda({ aoRender }: { aoRender: (observado: Observado) => void }) {
  aoRender({
    sessao: useSessao(),
    estadoDaRota: useLocation().state,
    endereco: `${useLocation().pathname}${useLocation().search}`,
    navegar: useNavigate(),
  });
  return null;
}

/** O app inteiro, ligado como em main.tsx, sobre o `fetch` que o teste simulou. */
export function montar(caminho: string, estado?: unknown) {
  let sessao: Observado['sessao'] | undefined;
  let navegar: NavigateFunction | undefined;
  let endereco = caminho;
  const estadosDeRota = new Set<unknown>();
  const api = criarApi();
  const porta = criarSessaoHttp(api);
  const conversas = criarConversasHttp(api);
  const curriculo = criarCurriculoHttp(api);
  const tela = render(
    <StrictMode>
      <TemaProvider porta={criarTemaNoNavegador()}>
        <MemoryRouter
          initialEntries={[
            {
              pathname: caminho.split('?')[0],
              search: caminho.includes('?') ? `?${caminho.split('?')[1]}` : '',
              state: estado,
            },
          ]}
        >
          <SessaoProvider porta={porta}>
            <OraculoProvider porta={conversas} curriculo={curriculo}>
              <PerfilProvider porta={criarPerfilHttp(api)}>
                <MercadoProvider porta={criarMercadoHttp(api)}>
                  <RedeProvider porta={criarRedeHttp(api)}>
                    <PlanoProvider porta={criarPlanoHttp(api)}>
                      <OportunidadesProvider porta={criarOportunidadesHttp(api)}>
                        <App />
                        <Sonda
                          aoRender={(observado) => {
                            sessao = observado.sessao;
                            navegar = observado.navegar;
                            endereco = observado.endereco;
                            estadosDeRota.add(observado.estadoDaRota);
                          }}
                        />
                      </OportunidadesProvider>
                    </PlanoProvider>
                  </RedeProvider>
                </MercadoProvider>
              </PerfilProvider>
            </OraculoProvider>
          </SessaoProvider>
        </MemoryRouter>
      </TemaProvider>
    </StrictMode>,
  );
  return {
    ...tela,
    porta,
    /** Troca de endereço sem recarregar, como um link ou o botão voltar. */
    ir: (destino: string) => navegar?.(destino),
    /** O caminho e a consulta da tela de agora ("/mercado/vagas?modelo=remoto"). */
    endereco: () => endereco,
    /** Tudo o que já foi passado como estado de navegação, em texto. */
    estadosDeRota: () => JSON.stringify([...estadosDeRota]),
    sessao: () => {
      if (!sessao) throw new Error('Sessão ainda não montada');
      return sessao;
    },
  };
}
