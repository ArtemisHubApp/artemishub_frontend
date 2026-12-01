# Design: frontend mínimo com a aba Oráculo de Carreira

**Issue:** artemishub_frontend#2. Relacionadas: artemishub_frontend#3 (acessibilidade), artemishub_backend#13, artemishub_agents#36 (API dos agentes), artemishub_docs#3 (ADR-001).
**Data:** 24/11/2026. **Estado:** aprovado pela Amanda em 24/11, com as telas.
**Telas:** [Artemis: telas mínimas](https://claude.ai/artifact/WziZHCMtrVnno3iBK41LoU) (link privado) e o [protótipo no Figma](https://www.figma.com/make/cXm6XGdpDm8D6xx61a91Hh/).

## Por que

O backend já guarda contas e conversas, mas ninguém consegue usá-lo sem uma tela. A primeira versão leva a usuária do cadastro até uma conversa com a Artemis, e a equipe melhora depois, por iterações.

## Objetivos

1. Criar conta (com consentimento), entrar e sair.
2. Na aba **Oráculo de Carreira**, conversar com a Artemis e reabrir conversas antigas.
3. Apagar uma conversa, todas ou a conta.
4. Seguir o visual do protótipo, com o logo do site.
5. Funcionar com agentes simulados e trocar pelos reais só por configuração.

## Fora do escopo

Outras abas (aparecem como "em breve"), voz, botões de modo, currículo, streaming, recuperação de senha, deploy, busca e notificações.

## Anti-objetivos

- Mostrar número, vaga, perfil ou porcentagem inventados.
- Prometer privacidade que não existe ("privado e seguro").
- Mostrar dado de uma usuária para outra no mesmo navegador.
- Interpretar como HTML o texto da usuária ou dos agentes.

## Abordagens

| Abordagem | Troca | Decisão |
|---|---|---|
| **A. Frontend real, com agentes simulados** | respostas de mentira até a agents#36; nada é descartado | **Escolhida pela Amanda** |
| B. Streamlit direto nos agentes | respostas reais já; sem login nem histórico, código descartado | Descartada |

## Decidido

- React 19, Vite, TypeScript e Tailwind 4, como o protótipo. Português do Brasil.
- Quem fala é **Artemis**; "Oráculo de Carreira" é a aba.
- Menu do protótipo, com as outras abas visíveis e "em breve".
- Paleta do site no GitHub Pages (`#53063a`, `#25031a`, `#a60c0b`, `#f5f2e9`, `#ece6d6`, `#e9cfd9`, `#ff6b5e`, `#2a1020`), decisão da Amanda em 24/11; logo do site. Contraste conferido na implementação.
- "Suas conversas" no lugar das porcentagens; microfone, busca, notificações e "online" fora.
- Modo (decisão da Amanda em 26/11): um só, "Conselho de carreira", generalista, sem os botões de modo do protótipo. O mesmo agente deve cobrir salário, direitos, negociação e, depois, a síntese de currículo. Cabeçalho do chat: "Artemis · Conselho de carreira".
- Nome (decisão da Amanda em 26/11): "Como você quer ser chamada?" obrigatório no cadastro, só o primeiro nome ou apelido (até 40 caracteres; não pedimos o nome completo), editável em Minha conta (artemishub_backend#25). O avatar mostra as iniciais, fica no fim do menu lateral e no topo do celular, e leva a Minha conta. Esse nome vai para os agentes, para a Artemis chamá-la pelo nome, e portanto para o LLM e o Langfuse (decisão da Amanda em 26/11; o consentimento diz isso). Nunca vai para os logs.
- Texto do Oráculo (pode mudar): "Descubra quanto o mercado paga, conheça seus direitos e chegue mais preparada à sua próxima conversa."
- Placeholder do campo (pode mudar): "Ex.: sou analista de sistemas em SP e ganho R$ 7.500. Está justo?". O rótulo do campo é fixo, "Mensagem para a Artemis", porque o placeholder some ao digitar.

- **Sessão em cookie** `HttpOnly`, `Secure`, `SameSite=Strict`, de 60 minutos: sobrevive à recarga e o JavaScript não lê o token. Frontend e API no mesmo endereço, com HTTPS no deploy. O login continua devolvendo o token para os testes e para outros clientes; o navegador ignora esse corpo. Sair apaga o cookie, mas não invalida um token já copiado.
- **Sem CORS por enquanto:** o app chama `/api/v1/...` (frontend#12); em desenvolvimento, o Vite tira o `/api` e repassa ao backend, que continua em `/v1`, e o navegador vê um endereço só. CORS entra se o deploy (backend#6) usar endereços diferentes.

## Telas e comportamento

| Tela | Comportamento |
|---|---|
| Entrar | erro único para e-mail ou senha errados. Sem rede (frontend#12), continua na tela, com o e-mail e o erro; se não deu para confirmar se o cookie foi gravado, diz isso e oferece "Verificar de novo", também em Criar conta. Se o cookie for de outra conta que não a do e-mail enviado, não a abre sozinho nem diz de quem é. Quando a API volta a responder, o aviso deixa de culpar a conexão |
| Criar conta | caixa "Li e concordo com o Aviso de Privacidade", numa linha só, com link discreto. Sem o aceite, não envia. Depois do cadastro, entra sozinha |
| Aviso de Privacidade | pública; texto de `GET /v1/consentimento`. Abrir e voltar não perde o que foi digitado no cadastro |
| Oráculo | a conversa é criada no primeiro envio, para não deixar conversas vazias |
| Início (aba "Meus Alvos") | saudação conforme a hora, com o nome ("Boa tarde, Juliana"), o título "Qual é o seu próximo alvo hoje?" e o botão "Conversar no Oráculo". É onde ela cai depois do login. O cartão "Alvo principal" e a data ficam fora até existirem alvos (decisão da Amanda em 26/11) |
| Minha conta | nome (editável) e e-mail; sair; apagar todas; apagar conta (digitar APAGAR). Antecipado para a entrega 2 (decisão da Amanda em 26/11): o avatar, a troca do nome (leitura por padrão; o lápis abre a edição, com Salvar nome e Cancelar), o e-mail só para leitura e o Sair; apagar todas e apagar a conta seguem na entrega 3 |

- **Rotas:** `/entrar`, `/criar-conta`, `/privacidade`, `/oraculo`, `/oraculo/:id`, `/conta` e as abas em construção. Sem login, vão para `/entrar`.
- **Enquanto a Artemis responde:** aviso "Pode levar até um minuto", envio bloqueado naquela conversa. O cliente espera 75 s. Se a rede cair ou o prazo passar, relê a conversa antes de oferecer nova tentativa, para não duplicar a pergunta.
- **Estados:** carregando, vazia, sem resposta (pergunta gravada sem resposta), indisponível, ocupada, erro de rede. 401 volta ao login com "Sua sessão terminou", limpa tudo da memória e preserva só o texto digitado, e só se a mesma conta entrar de novo.
- **Trocar de conversa ou de conta:** resposta que chega atrasada nunca aparece na conversa errada.
- **Resposta** (frontend#18, decisão da Amanda em 01/12, no lugar do texto puro): o Markdown que a Artemis escreve aparece formatado: negrito, itálico, listas com e sem número (o número fica como veio, porque pode ser artigo ou inciso), títulos, parágrafos e quebras de linha. Fontes e limites vêm no texto; citações como `[FONTE 1]` e `[RAIS]` ficam como vieram. Só links `https` (`[texto](url)` ou o endereço solto) viram clicáveis, com `rel="noopener noreferrer"`, e pela mesma regra: sem usuário ou senha no endereço e sem caractere de controle ou invisível. Como o texto vem de um LLM, o link com nome mostra o domínio de destino junto (salvo se o nome é o próprio endereço); nome que parece outro endereço ou domínio dá lugar ao endereço; nome invisível ou com controle de direção deixa tudo literal; `[FONTE N](url)` e `[RAIS](url)` ficam literais (o endereço vira link sozinho). HTML, imagem, tabela, código, citação em bloco e lista dentro de lista não são interpretados: aparecem como texto (os itens recuados entram na lista como itens comuns). Os títulos viram `h3`, abaixo do título do cartão.
- **Texto da usuária:** literal, como foi digitado; só os endereços `https` viram link.
- **Limite:** 1.000 caracteres, com contador. Aviso abaixo do campo: "Cuide da sua privacidade: não compartilhe nome completo, CPF, endereço ou outros dados que identifiquem você.".

## Ajustes do Oráculo (frontend#14)

- Apagar conversas e a conta ficam para a entrega seguinte (decisão da Amanda).
- O visual segue o desenho aprovado: título e descrição no topo (abaixo de 1024 px, só na conversa vazia: começada a conversa, ficam apenas para o leitor de tela, decisão da Amanda); chat num cartão com cabeçalho rosado; "Suas conversas" e a frase à direita a partir de 1024 px; abaixo disso, a lista abre num painel pelo cabeçalho do cartão (só o ícone abaixo de 640 px).
- Decisões da Amanda sobre o desenho: os nomes "Você" e "Artemis" continuam acima dos balões e o rótulo "Mensagem para a Artemis" continua visível.
- Botão redondo "Enviar mensagem" dentro da caixa; contador sempre visível, abaixo da caixa (decisão da Amanda); aviso de privacidade abaixo, sem ficar fixo.
- Avisos de falha em texto simples, sem a caixa com borda do desenho (para não parecerem botões).
- Várias abas só no frontend: sobra, na conversa nova, a possibilidade de uma conversa vazia ficar na outra conta.

## Mudanças no backend (issue própria)

| Mudança | Contrato |
|---|---|
| Apagar todas | `DELETE /v1/conversas` → 204; só as da usuária, inclusive com pergunta em andamento |
| Paginação | `GET /v1/conversas?limite=50&cursor=...` → `{"itens": [...], "proximo": "..." ou null}`; limite de 1 a 100 |
| 409 com motivo | `{"detail": "...", "codigo": "ocupada"}` (pergunta não gravada) ou `"expirada"` (pergunta gravada, resposta descartada) |
| Sessão em cookie | o login grava o cookie; `POST /v1/auth/sair` apaga; com cookie, POST e DELETE exigem `Origin` do próprio site; `Authorization` continua valendo e tem prioridade |
| Quem sou eu | `GET /v1/conta` diz se a sessão vale, para a tela abrir já logada |
| OpenAPI | modelos de resposta de auth e consentimento, e os erros 401, 404, 409 e 503 |
| Agentes simulados | servidor local só para desenvolvimento, no contrato v1, com respostas marcadas como simuladas |

## Estrutura e qualidade

- Clean architecture e componentização: `src/dominio` (regras), `src/aplicacao` (casos de uso, hooks e portas), `src/adaptadores` (HTTP) e `src/ui` (componentes e telas). Dependências só apontam para dentro, conferidas no lint. Telas não chamam `fetch`.
- Tipos gerados do OpenAPI do backend e versionados; o CI falha se estiverem desatualizados em relação ao arquivo OpenAPI salvo.
- Testes: Vitest e Testing Library (comportamento), axe (acessibilidade) e Playwright na jornada completa, com backend e agentes simulados.
- WCAG 2.2 AA: teclado, foco visível, rótulos, avisos para leitor de tela, contraste. Responsivo de 320 a 1440 px: navegação inferior no celular e no tablet, menu lateral no computador, e a conversa em tela cheia no celular.
- CI com lint, tipos, testes e build. Fontes e logo servidos pelo próprio app, sem chamar o Google Fonts. Um logo menor que os SVGs do site (de 0,5 a 2,4 MB).
- Nenhum segredo no frontend e nenhum dado pessoal em teste (`@example.com`). Nenhuma mensagem no console.

## Entregas

1. Backend: as mudanças da tabela.
2. Frontend: scaffold, CI, visual, entrar e criar conta, com o avatar, a troca do nome e o Sair.
3. Frontend: Oráculo e conta.
4. Jornada completa com Playwright, documentação e página do site.

Cada entrega passa por implementação, revisão e QA, como no backend.

## Fica para quem constrói

Biblioteca de rotas, forma do cursor, organização interna dos componentes e textos de erro menores.

## Em aberto

- Contrato do `/v1/responder` (Amanda, agents#36).
- Texto final do consentimento (ADR de LGPD).
- Expiração do token em 60 minutos sem renovação: uma conversa longa pede novo login.
