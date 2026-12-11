# Design: Vagas (em Salários & Mercado) e Academia Artemis

**Issues:** #46 (componentes e abas), #47 (Vagas), #48 (Academia). S2, risco R2: cria um contrato novo entre o front e o backend.
Backend: artemishub_backend#4 (oportunidades salvas e filtros, RF-11 e RF-13). Coleta: `dag_oportunidades` (Camila), fora desta tarefa.
**Data:** 04/12/2026. **Estado:** telas aprovadas no canvas [Artemis: telas mínimas](https://claude.ai/artifact/WziZHCMtrVnno3iBK41LoU) (link privado): 16 Salários, 17 Vagas no computador, 18 e 18b Vagas no celular, 19 e 20 Academia, e os componentes Pílula, Botão Salvar e Filtro suspenso. O brainstorming aconteceu no canvas e no handoff; esta spec registra as decisões e o contrato proposto.

## Por que

A usuária precisa de dois caminhos que hoje não existem no app: achar vagas de STEM (e as afirmativas para mulheres) já com a faixa salarial do cargo ao lado, para saber quanto pedir antes de se candidatar; e achar cursos, programas, projetos e eventos com o prazo de inscrição em destaque. As duas telas mostram a mesma coisa por baixo, uma **oportunidade** coletada de fonte conferida, e por isso dividem o contrato, a regra de prazo, o botão de salvar e os filtros.

## Objetivos

1. Componentes compartilhados (`Pilula`, `BotaoSalvar`, `FiltroSuspenso`), usados pela Rede sem mudar a aparência dela, para nenhuma tela escrever pílula ou botão de salvar à mão.
2. Salários & Mercado com duas abas em pílulas de navegação: Salários (`/mercado`, a tela de hoje, sem mudança) e Vagas (`/mercado/vagas`).
3. Vagas: busca, filtros (estado, modelo, nível e só afirmativas), ordem, card com a faixa da RAIS e o prazo, salvar e candidatar-se no site de quem anunciou.
4. Academia (`/academia`): carrossel "Inscrições fechando", pílulas de tipo, filtros de preço e formato, cards ordenados pelo prazo e o bloco "Em breve: mentoria".
5. Celular primeiro, WCAG 2.2 AA: alvos de 44 px, nomes acessíveis, estado em texto e não só por cor.

## Fora do escopo

- A coleta (`dag_oportunidades`, scraping) e as rotas no backend. O front propõe o contrato aqui e desenvolve contra o `servidorFalso`.
- Mentoria da Academia: aparece só no bloco "Em breve: mentoria". Trilhas saíram da tela.
- Candidatura dentro do app: ela sempre acontece no site da fonte.
- Notificação de prazo.

## Anti-objetivos (falha mesmo funcionando)

- Dado de exemplo do canvas (empresas, valores) no app ou nas fixtures. Fixtures só com nomes fictícios claros ("Empresa Fictícia A") e URLs `example.com`.
- Prazo dito só por cor: o texto sempre diz "Fecha em N dias", "Inscrições até …" ou "Publicada há N dias".
- Link de fora sem `urlSegura` (`dominio/links`) ou sem `rel="noopener noreferrer"`.
- Faixa salarial inventada: sem dado na RAIS, o card diz "sem dado na RAIS".
- Cor solta (hexadecimal) na tela: só os tokens de `src/ui/estilo.css`.

## Componentes (#46)

| Componente | Comportamento | Acessibilidade |
|---|---|---|
| `Pilula` | Ligada: fundo `marca`, texto `texto-sobre-acao`. Desligada: fundo `superficie`, borda `borda-acao`, texto `marca`, hover `superficie-suave`. Dois modos: botão de ligar (`aoClicar`) e link de navegação (`para`). | Botão: `aria-pressed`. Link: `aria-current="page"` quando ligada. Altura mínima de 44 px. |
| `BotaoSalvar` | Texto e marcador, sem borda: "Salvar" (marcador vazio) ou "Salva" (marcador cheio). | `aria-pressed` e `aria-label` com o nome do item ("Salvar a publicação de Ana", "Tirar das salvas a vaga Analista de dados"). |
| `FiltroSuspenso` | Visual da Pílula, com a seta `baixo` que gira 180° aberta. Com itens escolhidos: "Rótulo (n)", fundo `superficie-suave` e borda `marca`. Abre uma caixa com as opções em `Pilula` e "Limpar". Escolha única ou múltipla. Esc e clique fora fecham; Esc devolve o foco ao botão. | `aria-haspopup="true"`, `aria-expanded`, `aria-controls`; a caixa é um `role="group"` com o nome do rótulo. A seta não gira com `prefers-reduced-motion`. |
| `AbasDoMercado` (em `src/ui/mercado/`) | Pílulas de navegação Salários e Vagas, abaixo do título. O item do menu continua "Salários & Mercado" e fica marcado nas duas rotas. | `nav` com `aria-label="Seções de Salários & Mercado"`. |

Até a entrega 2, `/mercado/vagas` mostra o título "Vagas abertas", as abas e o aviso de que a área está em construção, para o link da aba não cair na rota coringa.

## Regra de prazo (Vagas e Academia, `src/dominio/oportunidades.ts`)

Calculada pela data de hoje (`Date` passado como parâmetro, para o teste):

| Caso | Texto | Visual |
|---|---|---|
| `inscricoes_ate` em até 7 dias (`PRAZO_URGENTE_DIAS`) | "Fecha hoje", "Fecha amanhã", "Fecha em N dias" | pílula `acao`, texto `texto-sobre-acao` |
| `inscricoes_ate` mais distante | "Inscrições até 20 dez" | neutro: fundo `fundo`, texto `marca` |
| sem `inscricoes_ate` | "Publicada há N dias" (ou "hoje", "ontem"), de `publicada_em` ou, se a fonte não informar, de `vista_pela_primeira_vez_em` | neutro |

Prazo vencido (`inscricoes_ate` antes de hoje) não deveria chegar do backend; se chegar, o card diz "Inscrições encerradas", neutro, e vai para o fim da ordem.

**Ordem "Prazo mais próximo":** primeiro as com `inscricoes_ate`, da data mais próxima para a mais distante; depois as sem prazo, das mais recentes (`publicada_em` ou `vista_pela_primeira_vez_em`) para as mais antigas. **"Mais recentes":** só pela data de publicação. O padrão fica numa constante única (`ORDEM_PADRAO`); se a maioria das vagas reais vier sem prazo, ele passa a ser "Mais recentes".

## Vagas (#47, `/mercado/vagas`)

- **Computador** (`useTelaLarga`): uma linha com a busca (a `BuscaDaRede` virou o componente `CampoDeBusca`, usado nas duas telas: lupa no campo, debounce de 300 ms, botão de limpar), `FiltroSuspenso` Estado (escolha única), Modelo (Remoto, Híbrido, Presencial) e Nível (Estágio, Júnior, Pleno, Sênior) e as `Pilula` "Só afirmativas" e "Salvas". Abaixo, o total em `aria-live="polite"` e "Ordenar por" (Prazo mais próximo, Mais recentes).
- **Celular:** busca e botão de ícone de filtros com uma bolinha mostrando quantos filtros estão ligados (`aria-label` "Filtros, N ligados"). Ele abre a folha "Filtros", no padrão da folha de `NovaPublicacao` (o `emFolha` do handoff não existe na `staging`; a prisão de foco saiu de `NovaPublicacao` para `src/ui/navegacao/prenderFoco.ts`, usada pelas duas folhas: diálogo modal, Esc fecha, foco preso, rolagem do fundo travada, rodapé fixo), com Estado (seletor), Modelo, Nível, "Só vagas afirmativas para mulheres" e "Só as vagas que salvei", e o rodapé "Limpar" / "Ver N vagas". Abaixo da busca, uma linha resume a lista ("3 vagas · afirmativas, remoto").
- **Card:** etiquetas "Afirmativa para mulheres", nível e modelo; cargo, empresa, local; "Fonte: … · vista em …"; a caixa com a faixa do cargo pela RAIS (P25 a P75 do endpoint de salários que já existe, pela família do `cbo` e pela UF da vaga; vaga remota sem UF usa a UF do perfil e, sem ela, `SP`, o mesmo padrão da tela de Salários; um pedido por família e UF, mesmo com várias vagas do mesmo cargo) e o link "Ver a faixa deste cargo", que leva a `/mercado?cbo=<cbo>&uf=<uf>&cargo=<título>` (a tela de Salários passa a ler esses dois parâmetros para preencher cargo e estado); o prazo; `BotaoSalvar` e "Candidatar-se no site" (nova aba, com "(abre em nova aba)" para o leitor de tela). Sem dado na RAIS: "sem dado na RAIS".
- **Estados:** carregando (esqueleto), erro (`FalhaDeConexao`), vazio ("Nenhuma vaga com esses filtros", com a dica de tirar filtros) e Salvas ("Você ainda não salvou nenhuma vaga."; a vaga tirada das salvas sai da lista na hora e volta se a chamada falhar). "Carregar mais" segue o cursor da API; a ordem também roda no front sobre o que chegou, para a página ficar certa mesmo antes de o backend ordenar.
- **URL:** busca, filtros e ordem em `useSearchParams` com `replace`, como na Rede (`?busca=&uf=&modelo=remoto,hibrido&nivel=&afirmativas=1&ordem=recentes&salvas=1`).

## Academia (#48, `/academia`)

O complemento ao handoff (canvas: Academia, AcademiaCelular, AcademiaConteudo e BotaoFiltros) mudou a tela e vale mais que a primeira versão desta seção: o anel da semana, as pílulas "Só gratuitos" e "Só online" e as Trilhas saíram.

- **Um componente só** dentro da `Estrutura`, no computador e no celular; os títulos das seções aparecem nos dois.
- **Topo:** sobretítulo "Academia Artemis", título "Aprenda para avançar" e o subtítulo "Cursos, programas, projetos e eventos para mulheres em STEM, reunidos toda semana para apoiar o próximo passo da sua carreira."
- **"Não deixe passar / Inscrições fechando":** carrossel horizontal com `scroll-snap` do que fecha de hoje até 14 dias (`PRAZO_FECHANDO_DIAS`), do mais próximo ao mais distante. Cards claros que alternam `superficie-suave`, `superficie` e `destaque`; a pílula do prazo é `acao` até 7 dias e branca depois (`EtiquetaDoPrazo sobreCor`); o tipo em texto; o título; quem oferece; e o botão redondo `acao` que abre o site (`BotaoDoSite forma="redondo"`, com o nome do item no nome acessível). Setas "Anteriores" e "Próximas" só no computador (`useTelaLarga`); no celular, rola com o dedo. O `scroll-padding-inline` é a margem da página (16 px, 32 px a partir de `sm`), e a margem negativa leva o trilho até a borda. A rolagem suave vem do CSS (`scroll-smooth`), que a regra global desliga com `prefers-reduced-motion`. Sem nada fechando, a seção some.
- **"Para você / Todas as oportunidades":** pílulas de tipo (Tudo, Cursos, Programas, Projetos, Eventos, Salvos), que no celular rolam numa linha só. Filtros: Preço (Gratuito, Pago) e Formato (Online, Presencial, Híbrido). No computador, um `FiltroSuspenso` "Filtros" à direita, com as duas seções, "Filtros (n)" e "Limpar". No celular, o `BotaoFiltros` (o mesmo de Vagas, extraído para `src/ui/componentes/`) abre a `FolhaDeFiltros` com Preço, Formato, "Limpar" e "Ver N oportunidades". O total fica num `role="status"`.
- **Card** (`CartaoDaOportunidade`): faixa colorida no topo pelo tipo, com o tipo em texto e, nos eventos, o selo da data ("Dia 13 dez", lido como "Evento em 13 dez"); corpo branco com título, quem oferece (e o local, se não for online), etiquetas (Afirmativa, formato, Gratuito ou Pago), "Fonte: … · vista em …", o prazo (`EtiquetaDoPrazo`), `BotaoSalvar` e "Ver no site" em nova aba.
- **Estados:** esqueleto, `FalhaDeConexao` ("Não deu para carregar as oportunidades."), vazio com filtros ("Nada com esses filtros"), sem nada aberto e Salvos vazio ("Você ainda não salvou nada aqui."). "Carregar mais" segue o cursor.
- **URL:** `?tipo=evento&preco=gratuito&formato=online,hibrido`, com `replace`. Um preço escolhido vira `gratuito=true` ou `false` na API; os dois (ou nenhum) não filtram.
- **Fim:** só o bloco "Em breve: mentoria" e a nota de que a lista é atualizada toda semana, de fontes aprovadas pela equipe.
- O item "Academia Artemis" deixa de ser "em breve" no menu lateral e na barra de baixo.

## Contrato proposto (para o backend, artemishub_backend#4)

O front não inventa o contrato: estes são os campos de que as telas precisam. O schema entra em `contratos/openapi.json` pelo PR do backend; até lá, o adaptador `oportunidadesHttp.ts` segue este formato e os testes usam o `servidorFalso`.

`GET /v1/oportunidades` (sessão obrigatória). Parâmetros, todos opcionais: `tipo` (`vaga`, `curso`, `programa`, `projeto`, `evento`; pode repetir), `busca`, `uf`, `modelo` (pode repetir), `nivel` (pode repetir), `afirmativa`, `gratuito` e `salvas` (booleanos; `gratuito=true` traz só as gratuitas, `false` só as pagas), `formato` (`online`, `presencial`, `hibrido`; pode repetir), `ordem` (`prazo` ou `recentes`), `cursor`. Resposta: `{ "oportunidades": [Oportunidade], "proximo": string | null, "total": int }`.

| Campo | Tipo | Observação |
|---|---|---|
| `id` | string | |
| `tipo` | `vaga` \| `curso` \| `programa` \| `projeto` \| `evento` | |
| `titulo` | string | cargo, no caso da vaga |
| `organizacao` | string | empresa ou quem oferece |
| `uf` | string \| null | sigla; nulo para remoto no Brasil todo |
| `cidade` | string \| null | |
| `modelo` | `remoto` \| `hibrido` \| `presencial` \| null | |
| `nivel` | `estagio` \| `junior` \| `pleno` \| `senior` \| null | só vagas |
| `afirmativa` | bool | afirmativa para mulheres |
| `gratuito` | bool | |
| `formato` | `online` \| `presencial` \| `hibrido` \| null | cursos, programas, projetos e eventos; substitui o booleano `online` da primeira proposta |
| `inscricoes_ate` | date \| null | |
| `publicada_em` | date \| null | se a fonte informar |
| `vista_pela_primeira_vez_em` | date | sempre presente, a coleta preenche |
| `data_do_evento` | date \| null | só eventos |
| `url` | string | `https`, página da fonte |
| `fonte` | string | nome legível da fonte |
| `cbo` | string \| null | só vagas, 6 dígitos; a faixa usa a família (4 primeiros) |
| `salva` | bool | da usuária da sessão |

`PUT /v1/oportunidades/{id}/salva` e `DELETE /v1/oportunidades/{id}/salva`: 204. Salvar é otimista no front: se falhar, o botão volta e aparece "Não deu para salvar. Tente de novo.", como na Rede.

## Decisões pendentes com a Camila (registradas, não bloqueiam)

- **Afirmativas:** a coleta traz todas as vagas de STEM e marca as afirmativas, ou só as afirmativas? O front funciona nos dois casos: o filtro "Só afirmativas" existe, e o padrão dele (ligado ou desligado) é a constante única `SO_AFIRMATIVAS_PADRAO`, hoje desligada.
- **Prazos:** as fontes informam `inscricoes_ate` e `publicada_em`? A regra de prazo já cobre a falta dos dois; se a maioria vier sem prazo, `ORDEM_PADRAO` passa a "recentes".

## Arquitetura no front

`src/dominio/oportunidades.ts` (tipos, prazo, ordem, filtros da URL) → `src/aplicacao/oportunidades/` (`PortaOportunidades`, provider, hook da lista com salvar otimista) → `src/adaptadores/oportunidadesHttp.ts` → telas `src/ui/telas/Vagas.tsx` e `src/ui/telas/Academia.tsx`, com as peças em `src/ui/vagas/` e `src/ui/academia/`. A faixa do card reutiliza `PortaMercado.obterFaixa`.

## Testes (vitest e testing-library, 375 px e largura de computador com `definirLargura`)

- A pílula liga e desliga; o link marca a página atual.
- O filtro suspenso abre, fecha com Esc e com clique fora e conta os itens.
- A folha do celular prende o foco e fecha com Esc.
- Os três casos de prazo (urgente, com data, sem data).
- A ordem "Prazo mais próximo" com e sem prazo.
- Salvar alterna (e volta se falhar).
- O estado vazio aparece.
- A URL guarda os filtros.
- `axe` sem violações nas telas novas.
