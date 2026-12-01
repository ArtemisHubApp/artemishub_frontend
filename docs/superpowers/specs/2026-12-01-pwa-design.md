# App instalável (PWA): desenho

- **Issue:** [artemishub_frontend#8](https://github.com/ArtemisHubApp/artemishub_frontend/issues/8)
- **Data:** 01/12/2026 (escrita depois da implementação, até o commit `6d89096`)
- **Decisão de origem:** ADR-012 (proposto): o service worker guarda só o shell e os assets, nunca respostas da `/api`.

## Objetivo

Deixar o Artemis instalável no computador e no celular, com janela própria, abrindo mesmo sem rede, para a demonstração de 04/12. Sem botão próprio de instalar: vale o do navegador (passos no README).

- `vite-plugin-pwa` 2.0.0 (Workbox 7.4.1), configurado em `pwa.ts`.
- Manifest: "Artemis Hub" / "Artemis", `pt-BR`, `standalone`, `theme_color` e `background_color` no token `fundo`.
- Ícones 192, 512, maskable 512 e apple-touch 180, do emblema oficial (a versão de 539 px do `artemishub_docs`, porque a de `public/marca` tem 96 px) sobre o `fundo`.
- Metas do iOS, com a barra de status `default`.

## Regra do service worker (LGPD)

O service worker nunca guarda nem intercepta nada de `/api`, que traz dado pessoal.

- Só precache do shell e dos arquivos estáticos (`html`, `js`, `css`, `png`, `woff2` e o manifest).
- Nenhum cache em tempo de execução.
- O fallback de navegação exclui `/api`, com ou sem consulta.
- Desligado no `npm run dev`: só o build de produção registra.

## Atualização

- A versão nova instala e espera. No topo aparecem "Há uma versão nova do Artemis. Ao atualizar, a tela recarrega." e o botão "Atualizar agora", sem mover o foco.
- Nada recarrega sem ela pedir. Com duas abas, atualizar uma não recarrega a outra.
- O registro é próprio (`src/adaptadores/atualizacaoPwa.ts`, atrás de `PortaDeAtualizacao`), porque o `registerSW` do plugin recarregaria as outras abas sozinho.
- A procura por versão nova acontece ao abrir ou recarregar, além das checagens do próprio navegador.

## Sem rede

O shell abre pelo precache e o app mostra o "Sem conexão" que já existia. Como nada de `/api` é guardado, não há dado antigo nem de outra conta para mostrar.

## Fora do escopo

Botão próprio de instalar, notificações push, uso de dados sem rede, procura periódica de versão com o app aberto e configuração do gateway no deploy (backend#6).

## Como é testado

**Automatizado**

- `testes/build.test.ts`: roda o `sw.js` de um build real e confere que `/api` não é interceptado, que não há cache em tempo de execução, que o precache só tem shell e estáticos, e o manifest, os ícones e as metas.
- `atualizacaoPwa.test.ts`, `AvisoDeNovaVersao.test.tsx` e `NovaVersao.test.tsx`: aviso, atualização a pedido e outra aba.

**Manual**, no Chrome, com `vite build` e `preview` contra o backend com agentes simulados

- Manifest sem erros e nenhum erro de instalabilidade.
- Cache Storage depois do uso logado: sem `/api` e sem dado pessoal.
- Sem rede, e atualização com dois builds e duas abas.
- Recorte de tela emulado; `npm run dev` sem service worker.

**Não verificado:** instalar de fato, aparelho real (Android ou iOS), Safari, Firefox, Lighthouse e deploy com HTTPS.

## Riscos

- **Vazamento por cache:** mudança em `pwa.ts` que toque em `/api` faz o teste do build falhar.
- **Instalação exige HTTPS ou `localhost`:** pelo IP da rede em HTTP não instala.
- **Cabeçalhos no deploy:** o gateway deve servir `/sw.js` e `/index.html` com `Cache-Control: no-cache`.
- **iOS:** o app instalado não aproveita a sessão do Safari.
- **Dependência de build:** `npm audit` aponta GHSA-3g3m-2fjr-6pw4 (`glob`, via `workbox-build`).
- **Reversão:** tirar o plugin não remove o service worker já instalado nos navegadores; seria preciso publicar um que se desregistre (`selfDestroying` do plugin), não testado aqui.
