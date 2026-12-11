import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { criarApi } from './adaptadores/api/cliente';
import { criarAtualizacaoPwa } from './adaptadores/atualizacaoPwa';
import { criarConversasHttp } from './adaptadores/conversasHttp';
import { criarCurriculoHttp } from './adaptadores/curriculoHttp';
import { criarMercadoHttp } from './adaptadores/mercadoHttp';
import { criarOportunidadesHttp } from './adaptadores/oportunidadesHttp';
import { criarPerfilHttp } from './adaptadores/perfilHttp';
import { criarPlanoHttp } from './adaptadores/planoHttp';
import { criarRedeHttp } from './adaptadores/redeHttp';
import { criarSessaoHttp } from './adaptadores/sessaoHttp';
import { criarTemaNoNavegador } from './adaptadores/temaNoNavegador';
import { MercadoProvider } from './aplicacao/mercado/MercadoProvider';
import { OportunidadesProvider } from './aplicacao/oportunidades/OportunidadesProvider';
import { OraculoProvider } from './aplicacao/oraculo/OraculoProvider';
import { PerfilProvider } from './aplicacao/perfil/PerfilProvider';
import { PlanoProvider } from './aplicacao/plano/PlanoProvider';
import { RedeProvider } from './aplicacao/rede/RedeProvider';
import { SessaoProvider } from './aplicacao/sessao/Sessao';
import { TemaProvider } from './aplicacao/tema/TemaProvider';
import { App } from './ui/App';
import { NovaVersao } from './ui/navegacao/NovaVersao';
import './ui/estilo.css';

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('Elemento #raiz não encontrado em index.html');

// Um cliente só: o 401 de qualquer rota encerra a sessão.
const api = criarApi();
// O service worker só existe no build; no `npm run dev` ele fica desligado.
const atualizacao = criarAtualizacaoPwa(import.meta.env.PROD ? navigator.serviceWorker : undefined, () =>
  window.location.reload(),
);

createRoot(raiz).render(
  <StrictMode>
    <TemaProvider porta={criarTemaNoNavegador()}>
      <NovaVersao porta={atualizacao} />
      <BrowserRouter>
        <SessaoProvider porta={criarSessaoHttp(api)}>
          <OraculoProvider porta={criarConversasHttp(api)} curriculo={criarCurriculoHttp(api)}>
            <PerfilProvider porta={criarPerfilHttp(api)}>
              <MercadoProvider porta={criarMercadoHttp(api)}>
                <RedeProvider porta={criarRedeHttp(api)}>
                  <PlanoProvider porta={criarPlanoHttp(api)}>
                    <OportunidadesProvider porta={criarOportunidadesHttp(api)}>
                      <App />
                    </OportunidadesProvider>
                  </PlanoProvider>
                </RedeProvider>
              </MercadoProvider>
            </PerfilProvider>
          </OraculoProvider>
        </SessaoProvider>
      </BrowserRouter>
    </TemaProvider>
  </StrictMode>,
);
