import { render } from '@testing-library/react';
import { StrictMode } from 'react';
import { MemoryRouter } from 'react-router';
import { criarSessaoHttp } from '../adaptadores/sessaoHttp';
import { SessaoProvider, useSessao } from '../aplicacao/sessao/Sessao';
import { App } from '../ui/App';

/** Ainda não há botão de sair nas telas (vem com Minha conta); o teste chama a sessão por aqui. */
function SondaDaSessao({ aoRender }: { aoRender: (sessao: ReturnType<typeof useSessao>) => void }) {
  aoRender(useSessao());
  return null;
}

/** O app inteiro, ligado como em main.tsx, sobre o `fetch` que o teste simulou. */
export function montar(caminho: string, estado?: unknown) {
  let sessao: ReturnType<typeof useSessao> | undefined;
  const porta = criarSessaoHttp();
  const tela = render(
    <StrictMode>
      <MemoryRouter initialEntries={[{ pathname: caminho, state: estado }]}>
        <SessaoProvider porta={porta}>
          <App />
          <SondaDaSessao
            aoRender={(atual) => {
              sessao = atual;
            }}
          />
        </SessaoProvider>
      </MemoryRouter>
    </StrictMode>,
  );
  return {
    ...tela,
    porta,
    sessao: () => {
      if (!sessao) throw new Error('Sessão ainda não montada');
      return sessao;
    },
  };
}
