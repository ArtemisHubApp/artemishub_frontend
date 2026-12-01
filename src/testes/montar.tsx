import { render } from '@testing-library/react';
import { StrictMode } from 'react';
import { MemoryRouter, useLocation, useNavigate, type NavigateFunction } from 'react-router';
import { criarSessaoHttp } from '../adaptadores/sessaoHttp';
import { SessaoProvider, useSessao } from '../aplicacao/sessao/Sessao';
import { App } from '../ui/App';

interface Observado {
  sessao: ReturnType<typeof useSessao>;
  estadoDaRota: unknown;
  navegar: NavigateFunction;
}

/**
 * Dá ao teste a sessão e o que o roteador põe no histórico: com MemoryRouter, `window.history.state`
 * não vê nada.
 */
function Sonda({ aoRender }: { aoRender: (observado: Observado) => void }) {
  aoRender({ sessao: useSessao(), estadoDaRota: useLocation().state, navegar: useNavigate() });
  return null;
}

/** O app inteiro, ligado como em main.tsx, sobre o `fetch` que o teste simulou. */
export function montar(caminho: string, estado?: unknown) {
  let sessao: Observado['sessao'] | undefined;
  let navegar: NavigateFunction | undefined;
  const estadosDeRota = new Set<unknown>();
  const porta = criarSessaoHttp();
  const tela = render(
    <StrictMode>
      <MemoryRouter initialEntries={[{ pathname: caminho, state: estado }]}>
        <SessaoProvider porta={porta}>
          <App />
          <Sonda
            aoRender={(observado) => {
              sessao = observado.sessao;
              navegar = observado.navegar;
              estadosDeRota.add(observado.estadoDaRota);
            }}
          />
        </SessaoProvider>
      </MemoryRouter>
    </StrictMode>,
  );
  return {
    ...tela,
    porta,
    /** Troca de endereço sem recarregar, como um link ou o botão voltar. */
    ir: (destino: string) => navegar?.(destino),
    /** Tudo o que já foi passado como estado de navegação, em texto. */
    estadosDeRota: () => JSON.stringify([...estadosDeRota]),
    sessao: () => {
      if (!sessao) throw new Error('Sessão ainda não montada');
      return sessao;
    },
  };
}
