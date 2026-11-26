import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { criarSessaoHttp } from './adaptadores/sessaoHttp';
import { SessaoProvider } from './aplicacao/sessao/Sessao';
import { App } from './ui/App';
import './ui/estilo.css';

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('Elemento #raiz não encontrado em index.html');

createRoot(raiz).render(
  <StrictMode>
    <BrowserRouter>
      <SessaoProvider porta={criarSessaoHttp()}>
        <App />
      </SessaoProvider>
    </BrowserRouter>
  </StrictMode>,
);
