import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { criarApi } from './adaptadores/api/cliente';
import { criarConversasHttp } from './adaptadores/conversasHttp';
import { criarSessaoHttp } from './adaptadores/sessaoHttp';
import { OraculoProvider } from './aplicacao/oraculo/OraculoProvider';
import { SessaoProvider } from './aplicacao/sessao/Sessao';
import { App } from './ui/App';
import './ui/estilo.css';

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('Elemento #raiz não encontrado em index.html');

// Um cliente só: o 401 de qualquer rota encerra a sessão.
const api = criarApi();

createRoot(raiz).render(
  <StrictMode>
    <BrowserRouter>
      <SessaoProvider porta={criarSessaoHttp(api)}>
        <OraculoProvider porta={criarConversasHttp(api)}>
          <App />
        </OraculoProvider>
      </SessaoProvider>
    </BrowserRouter>
  </StrictMode>,
);
