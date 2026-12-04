# Design: tela Salários & Mercado

**Issue:** artemishub_frontend#25 (S2, risco R2: contrato novo entre três repositórios). Backend: artemishub_backend#44. Agents: artemishub_agents#103. Experiência por faixa depende de artemishub_agents#53.
**Data:** 04/12/2026. **Estado:** proposta visual aprovada pela Amanda em 04/12 (quadro 14 do canvas [Artemis: telas mínimas](https://claude.ai/artifact/WziZHCMtrVnno3iBK41LoU), link privado); abordagem A aprovada pela Amanda em 04/12 ("pode ir implementando").

## Por que

A aba Salários & Mercado é "em breve" desde o frontend mínimo. O alvo II do onboarding ("Receber um salário justo") promete que a usuária vai ver o lugar dela no mercado, e hoje a única forma de ver um número é perguntar ao Oráculo. A RAIS 2025 já está agregada nos agents (`data/agregados/salarios_rais_2025.csv`: família da CBO × UF × sexo, com P25, mediana e P75, mínimo de 30 vínculos por recorte) e é lida pela `ConsultaRais` dentro do grafo. Falta levar esse número a uma tela própria, sem passar pelo chat.

## Objetivos

1. A usuária escolhe o cargo (família da CBO, com busca tolerante a erro de digitação) e o estado, e vê a faixa de mercado: 25º percentil, mediana e 75º percentil, com a fonte.
2. Ela pode informar o salário bruto mensal (opcional). A flecha mostra onde ele cai na faixa e a frase do resultado diz a distância até a mediana, com o "X% abaixo/acima" destacado. **O salário nunca sai do navegador.**
3. Mulheres e homens no mesmo recorte, com a diferença bruta e o aviso de que ela não controla outros fatores.
4. A barra "Negocie com dados" leva ao Oráculo para treinar a negociação.
5. Celular primeiro: funciona a partir de 320 px, com fonte ampliada e por teclado e leitor de tela.

## Fora do escopo

- **Experiência**: o filtro "Experiência" e o bloco "Como a faixa cresce com a experiência" do protótipo. A RAIS agregada não tem experiência; ela vem do modelo quantílico, na `estimar_faixa` (agents#53, ainda aberta). Entram numa issue de continuação, quando a #53 fechar. Ver "Decisão para aprovar".
- Faixa de referência (homem branco) e correção pelo IPCA: também da #53.
- O alvo na tela de Início (quadro 13, outra issue).
- Guardar a consulta ou o salário em qualquer lugar.

## Anti-objetivos (falha mesmo funcionando)

- O salário digitado ir para o backend, para a URL, para o storage do navegador, para logs ou para o Langfuse.
- Mostrar número de recorte com menos de 30 vínculos.
- Flecha presa na ponta que esconda a distância real (o caso dos R$ 2.500 numa faixa que começa em R$ 3.900).
- Frase que julgue a usuária ("você ganha mal") em vez de apontar o que fazer com o dado.
- Diferença entre mulheres e homens apresentada como prova de discriminação individual.

## Decisão para aprovar

| Abordagem | Troca | Proposta |
|---|---|---|
| **A. Entregar agora com a RAIS agregada** (cargo e estado), experiência numa issue de continuação | sai nesta semana e usa dados já versionados; a tela fica sem o filtro de experiência até a #53 | **recomendada** |
| B. Esperar a `estimar_faixa` (#53) e entregar tudo junto | tela completa como no protótipo, mas sem data, e depende do go/no-go do modelo | descartada |
| C. Estimar a experiência no frontend com fatores fixos | parece completa, mas inventa números sem fonte | descartada (fere "sempre citando as fontes") |

## Fluxo e contrato

Frontend → backend → agents. O backend não guarda nada: a consulta não tem dado pessoal.

| Camada | Rota | Resposta |
|---|---|---|
| agents (#103) | `GET /mercado/ocupacoes?termo=` | até 5 `{cbo_familia, nome}`, pela `buscar_ocupacao` (com a correção de digitação) |
| agents (#103) | `GET /mercado/faixa?cbo_familia=&uf=` | `{cbo_familia, nome, uf_pedida, uf_usada, ano, fonte, por_sexo: {todos, feminino, masculino}, diferenca_bruta_mediana_pct, avisos}`; cada recorte `{n, p25, p50, p75}` ou ausente; é a `salarios.consultar` sem o `salario` |
| backend (#44) | `GET /v1/mercado/ocupacoes`, `GET /v1/mercado/faixa` | o mesmo corpo, com sessão obrigatória; schema em `contratos/mercado.v1.schema.json` e as rotas no `openapi.json` |

Quando a UF não tem mulheres e homens suficientes, a `consultar` já cai para o Brasil todo e avisa; a tela mostra "Números do Brasil todo: {UF} tem poucos vínculos neste cargo."

## Tela

Rota `/mercado`, com sessão, na `Estrutura` de sempre (menu lateral no computador, navegação inferior no celular). A aba deixa de ser `emBreve`.

1. **Cabeçalho**: eyebrow "Inteligência salarial", título "Seu valor, com dados", subtítulo "Descubra quanto o mercado paga por cargo, estado e experiência e vá para qualquer negociação sabendo o seu valor." Enquanto a experiência não entra, o subtítulo fica "por cargo e estado".
2. **O que comparar**: campo Cargo com sugestões (combobox, até 5 famílias da CBO; a escolha fica com o código) e select Estado (27 UFs). Os dois vêm preenchidos pelo perfil do onboarding quando existem: a UF direto; o cargo como texto de busca, e a primeira ocupação encontrada já vem escolhida, para a faixa aparecer ao abrir (o nome da ocupação aparece no campo e na frase, e ela troca se não for a dela).
3. **Faixa de mercado**: a frase "{Cargo} {na/no/em} {estado}: a mediana é {R$}. Metade ganha entre {P25} e {P75} de salário bruto. Fonte: {fonte}." O gráfico é decorativo (`aria-hidden`), porque a frase já diz tudo: barra com gradiente do rosa claro ao vermelho escuro, tracinhos brancos nos percentis, bolinha roxa na mediana e os rótulos "25º percentil", "Mediana", "75º percentil" com os valores.
4. **Seu salário**: campo "Seu salário bruto mensal (opcional)", com máscara de reais enquanto digita, e a dica "Não guardamos esse número: ele serve só para esta comparação." Com valor, a flecha cai sobre a barra com a etiqueta "Você · R$ X", e a frase do resultado aparece numa região `aria-live="polite"`.
5. **Barra "Negocie com dados"**: três passos (Use a mediana como referência; Mostre suas entregas em números; Ensaie com o Oráculo antes da conversa real) e o botão "Treinar a negociação", que abre o Oráculo.
6. **Mulheres e homens neste recorte**: as duas medianas em barras horizontais e a frase "Mulheres ganham {X}% menos que homens neste recorte." com o aviso da diferença bruta. Sem um dos dois recortes, o bloco some.
7. **Rodapé**: fonte e as limitações da RAIS (só emprego formal do setor privado; PJ, autônomas e servidoras ficam de fora).

Espaço de 24 px entre os blocos, e 40 px do cabeçalho ao primeiro bloco.

## Regras de domínio (`src/dominio/mercado.ts`, funções puras)

- **`lerReais(texto)`**: só os dígitos, sem zeros à esquerda, até 7 dígitos; vazio vira `null`.
- **`formatarReais(valor)`**: `R$ 2.500` (pt-BR, sem centavos).
- **`escala(faixa, salario)`**: domínio `[lo, hi]` com `lo = max(0,3·P25, min(P25 − 0,4·A, salário − 0,2·A))` e `hi = max(P75 + 0,4·A, min(salário + 0,2·A, 2,5·P75))`, sendo `A = P75 − P25`; sem salário, só os termos da faixa. Devolve a posição em % (0 a 100) de P25, mediana, P75 e do salário. A escala se estende até o salário para mostrar a distância real; além dos limites, a flecha encosta na ponta.
- **`ancoraDaEtiqueta(pos)`**: abaixo de 12% alinha a etiqueta pela esquerda; acima de 88%, pela direita; senão, centralizada.
- **`veredito(faixa, salario)`**: `{ destaque, resto }`. A diferença é `round((salário / mediana − 1) · 100)`. Até 2% vira "na mediana" + " deste recorte."; senão "{N}% abaixo|acima" + " da mediana." e a segunda frase:
  - abaixo do P25: "Há espaço para pedir um ajuste, e esses dados sustentam o pedido."
  - entre o P25 e a mediana: "A mediana é uma boa meta para a próxima conversa."
  - entre a mediana e o P75: "Você está na metade de cima da faixa."
  - acima do P75: "Seu salário está entre os mais altos deste recorte."
- **Rótulos que se encostam**: se a distância entre dois rótulos for menor que 14% da largura, o da mediana some do gráfico (o valor continua na frase). No celular (abaixo de 640 px), os três rótulos saem de baixo dos pontos e viram uma linha de três colunas, porque não cabem lado a lado.

## Estados

- **Carregando**: a faixa mostra o esqueleto do gráfico, sem números.
- **Sem cargo escolhido**: "Escolha um cargo para ver a faixa."
- **Recorte sem dados**: "Ainda não há vínculos suficientes da RAIS para este cargo, nem no Brasil todo." e a sugestão de um cargo parecido.
- **Falha de conexão**: o `FalhaDeConexao` de sempre, com "Tentar de novo".
- **Sessão expirada (401)**: o mesmo caminho das outras telas.

## Arquitetura no frontend

- `dominio/mercado.ts`: tipos `Ocupacao`, `Faixa`, `Recorte` e as regras acima.
- `aplicacao/mercado/PortaMercado.ts` (`buscarOcupacoes(termo)`, `obterFaixa(cboFamilia, uf)`) e o hook `useFaixaDeMercado`.
- `adaptadores/mercadoHttp.ts`, sobre o cliente gerado do `openapi.json`.
- `ui/telas/Mercado.tsx` e `ui/mercado/` (`GraficoDaFaixa`, `CampoDeSalario`, `BarraDeNegociacao`, `MulheresEHomens`).
- `dominio/perfil.ts`: o rótulo do alvo `valor` passa a ser "Receber um salário justo".

## Testes

- Domínio: `lerReais`, `formatarReais`, `escala` (os casos R$ 2.000, 2.500, 4.000, 9.000 e 50.000 da faixa 3.900/4.800/6.200), `veredito` nas cinco regiões, rótulos que se encostam.
- Tela: preenche pelo perfil; escolhe cargo e estado; o salário digitado não aparece em nenhuma requisição (espião no `fetch`); a frase é anunciada; recorte que cai para o Brasil mostra o aviso; recorte sem dados; falha de conexão; sem mulheres ou sem homens o bloco some.
- Acessibilidade: combobox por teclado, rótulos dos campos, contraste do destaque (#a60c0b sobre #e9cfd9, cerca de 5,3:1).

## Docs

README do frontend (telas), página de telas do `artemishub_docs` se descrever as abas, e o contrato novo citado no README do backend e dos agents nos PRs deles.
