import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { criarAtualizacaoPwa } from './adaptadores/atualizacaoPwa';
import { criarSessaoHttp } from './adaptadores/sessaoHttp';
import { SessaoProvider } from './aplicacao/sessao/Sessao';
import { App } from './ui/App';
import { NovaVersao } from './ui/navegacao/NovaVersao';
import './ui/estilo.css';

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('Elemento #raiz não encontrado em index.html');

// O service worker só existe no build; no `npm run dev` ele fica desligado.
const atualizacao = criarAtualizacaoPwa(import.meta.env.PROD ? navigator.serviceWorker : undefined, () =>
  window.location.reload(),
);

createRoot(raiz).render(
  <StrictMode>
    <NovaVersao porta={atualizacao} />
    <BrowserRouter>
      <SessaoProvider porta={criarSessaoHttp()}>
        <App />
      </SessaoProvider>
    </BrowserRouter>
  </StrictMode>,
);
