# Design: Rede Artemis (MVP)

**Issues:** artemishub_frontend#29 e artemishub_backend#47 (S3, risco R3: conteúdo de uma usuária visto por outras, upload de imagem e dado pessoal).
**Data:** 04/12/2026. **Estado:** proposta visual aprovada pela Amanda em 04/12 (quadro "15. Rede Artemis" do canvas [Artemis: telas mínimas](https://claude.ai/artifact/WziZHCMtrVnno3iBK41LoU), link privado, com os estados no Tweaks). Abordagem A (tudo no backend) aprovada em 04/12.

## Por que

As premissas do PDR dizem que informação confiável **aliada a apoio e comunidade** aumenta a confiança para negociar (P3) e que redes de apoio reduzem a saída de mulheres de STEM (P4). Hoje nenhuma tela deixa uma usuária falar com outra: a aba Rede Artemis é "em breve". O Artemis é um produto demonstrativo, e a Rede entra como MVP para a validação com usuárias: publicações de verdade, sem moderação, com os cuidados mínimos abaixo e o resto registrado como "em breve".

## Objetivos

1. A usuária lê as publicações das outras, filtra por tema (Para você · Carreira · Trocas · Mentoria) e vê as que salvou (Salvas).
2. Ela publica um texto com tema obrigatório e, se quiser, uma imagem com descrição.
3. Ela curte, comenta, salva e exclui as próprias publicações e comentários.
4. Quem publicou aparece pelo apelido e por uma área, nunca pelo nome completo nem pelo cargo.
5. Celular primeiro, de 320 a 1440 px, por teclado e leitor de tela.

## Fora do escopo (vão para os docs como "em breve")

- Moderação, denúncia e bloqueio.
- Conferência automática de dado pessoal antes de publicar (abordagem B: os agentes checariam o texto).
- PDF e mais de uma imagem por publicação.
- Mentoras, círculos por área e personalizar o "Para você".
- Editar publicação ou comentário (ela exclui e publica de novo).
- Resposta a comentário e notificações.
- Vagas afirmativas: vão para a Academia Artemis, com cursos e bolsas.

## Anti-objetivos (falha mesmo funcionando)

- Expor o nome completo, o e-mail, o cargo ou a UF de quem publicou.
- Imagem servida com a localização ou outros metadados da foto original.
- Uma usuária conseguir excluir publicação ou comentário de outra.
- Imagem ou publicação de uma conta apagada continuar visível.
- Curtidas ou salvas de uma usuária visíveis para outra (só o total de curtidas aparece).
- Texto da usuária ir para os agentes, para o Langfuse ou para logs.

## Abordagens

| Abordagem | Troca | Escolha |
|---|---|---|
| **A. Tudo no backend** (tabelas no Postgres, rotas `/v1/rede`) | dois repos, segue "dados pessoais só no Postgres do backend"; sem filtro antes de publicar | **escolhida** |
| B. Como A, com os agentes conferindo dado pessoal antes de publicar | protege desde já, mas três repos, LLM a cada publicação, prompt e avaliação novos | "em breve" |
| C. Fórum pronto hospedado por nós (Discourse, Flarum, NodeBB, Forem, Misago) | moderação pronta, mas outro serviço para implantar, segundo banco com dado pessoal (fere o ADR-012), login e visual para integrar | descartada; o Discourse é o candidato se a Rede crescer |

## Contrato (backend#47)

Todas com sessão; escrita com `Origin`. Toda resposta de `/v1` sai com `Cache-Control: no-store`, como as outras.

| Rota | Entrada | Saída |
|---|---|---|
| `GET /v1/rede/publicacoes?tema=&salvas=&busca=&cursor=` | `tema` ∈ `carreira`, `trocas`, `mentoria` (opcional); `salvas=true` (opcional, não combina com `tema`); `busca` (opcional, até 100 caracteres: procura no texto das publicações sem diferenciar maiúsculas, combina com `tema` ou `salvas`; `%` e `_` são letras) | `{publicacoes: [Publicacao], proximo: cursor \| null}`, 20 por página, mais recentes primeiro |
| `POST /v1/rede/publicacoes` | `multipart/form-data`: `texto` (1 a 1000 caracteres depois de juntar espaços), `tema`, `imagem` (opcional), `descricao_da_imagem` (opcional, até 300) | `Publicacao`, 201 |
| `DELETE /v1/rede/publicacoes/{id}` | | 204; 404 se não existe **ou não é dela** (não revela que existe) |
| `PUT` / `DELETE /v1/rede/publicacoes/{id}/curtida` | | `{curtidas, curtida}` |
| `PUT` / `DELETE /v1/rede/publicacoes/{id}/salva` | | `{salva}` |
| `GET /v1/rede/publicacoes/{id}/comentarios` | | `{comentarios: [Comentario]}`, mais antigos primeiro, até 200 |
| `POST /v1/rede/publicacoes/{id}/comentarios` | `{texto}` (1 a 500) | `Comentario`, 201 |
| `DELETE /v1/rede/comentarios/{id}` | | 204; 404 se não é dela |
| `GET /v1/rede/imagens/{id}` | | a imagem em WebP |

`Publicacao`: `{id, autora: {apelido, area}, tema, texto, imagem: {url, descricao} | null, criada_em, curtidas, curtida, salva, comentarios, minha}`. `Comentario`: `{id, autora: {apelido, area}, texto, criado_em, minha}`. `curtida`, `salva` e `minha` dizem respeito a quem pede. `area` é o rótulo da primeira área do perfil, ou `null`. `apelido` é o nome da conta (o cadastro já pede só o primeiro nome ou apelido).

### Imagem

- Uma por publicação; até 5 MB enviados; aceita só PNG, JPEG ou WebP, reconhecidos pelos primeiros bytes, não pela extensão.
- O backend decodifica com o Pillow, recusa acima de 25 milhões de pixels (bomba de descompressão), aplica a rotação do EXIF, reduz para no máximo 2000 px no lado maior e **recodifica em WebP sem metadados**. Só a imagem recodificada é guardada; o original nunca vai para o banco nem para o disco.
- Fica numa tabela própria no Postgres (`bytea`), apagada com a publicação.
- Servida com `Content-Type: image/webp`, `X-Content-Type-Options: nosniff` e `Content-Disposition: inline`.
- **Decisão minha a conferir:** a recodificação roda no backend, não no leitor isolado do ADR-012. Imagem é bem mais simples que PDF, e o Pillow com limite de pixels cobre o MVP. Se a equipe preferir o leitor, a rota muda de lugar e o contrato fica igual.

### Exclusão

- Excluir a publicação apaga os comentários, as curtidas, as salvas e a imagem (cascata).
- Apagar a conta apaga tudo o que ela publicou, comentou, curtiu e salvou.
- Comentários dela nas publicações de outras também somem com a conta.

## Tela

Rota `/rede`, com sessão, na `Estrutura` de sempre. A aba deixa de ser "em breve".

1. **Topo:** sobretítulo "Rede Artemis", h1 "Juntas, a gente vai mais longe", o texto "Conte o que deu certo, pergunte o que ainda não sabe e ajude outra mulher a dar o próximo passo.". Logo abaixo, numa linha: o campo "Buscar na Rede" e o botão de criar. No computador, o botão diz "Criar publicação"; no celular, é um "+" redondo com o mesmo nome acessível, para caber ao lado da busca (sem botão flutuante, que disputaria espaço com a navegação inferior).
   - **Busca:** procura só no texto das publicações. Vai para a URL (`?busca=`) 300 ms depois da última tecla (ou no Enter), combina com a tag escolhida e continua ao trocar de tag; o "✕" ("Limpar busca") limpa na hora. Sem resultado: "Nada sobre “{busca}” ainda." e "Que tal perguntar?", com "Criar publicação". Acento e maiúscula não contam: "salario" acha "Salário" e "estágio" acha "estagio" (o backend compara sem acento).
2. **Filtros:** grupo "Filtrar por tema" com botões `aria-pressed`: Para você, Carreira, Trocas, Mentoria, Salvas. O filtro fica na URL (`/rede?tema=trocas`, `/rede?salvas=1`), para voltar ao mesmo lugar.
3. **Nova publicação** (sempre um `role="dialog"`: no computador, um modal no centro com o feed ao fundo; no celular, uma folha que cobre a tela por cima da navegação. "Cancelar" e "Publicar" ficam presos no rodapé. "Cancelar" fecha na hora; Esc e o clique no fundo fecham na hora se nada foi escrito e, com texto ou imagem, perguntam "Descartar esta publicação? O que você escreveu se perde." (Descartar / Continuar escrevendo). Ao fechar, ou depois de publicar, o foco volta ao botão de criar):
   - "O que você quer compartilhar?" (textarea, contador "N de 1000 caracteres");
   - tema em botões de rádio (Carreira, Trocas, Mentoria), com "(obrigatório, é por ele que as outras filtram)";
   - "Adicionar imagem" (opcional; a dica "PNG, JPG ou WebP, até 5 MB. Apagamos a localização e outros dados escondidos na foto."); com imagem: prévia, nome, "Remover imagem" e "Descreva a imagem (para quem usa leitor de tela)", opcional;
   - o aviso "Outras usuárias vão ver seu apelido ({apelido}) e sua área ({área}). Não cite nomes de colegas, empresa com salário nem dados pessoais, e confira se a imagem não mostra nomes, e-mails ou documentos." Sem área no perfil: "…seu apelido ({apelido}). …";
   - "Publicar" e "Cancelar". Faltando texto ou tema, "Publicar" diz o que falta, sem enviar.
   - Ao abrir com um tema filtrado, esse tema já vem marcado; sem filtro de tema, nenhum.
   - Depois de publicar, o filtro vai para o tema escolhido (sem a busca), a publicação aparece no topo e um toast diz "Publicação feita." (anunciado como status, some em 8 s ou no ✕).
   - Texto recusado pelo backend (422 sem imagem): "O texto não foi aceito. Confira se ele não ficou vazio ou longo demais."; o rascunho fica.
4. **Publicação:** inicial, apelido, área · quando ("há 2 horas", "ontem", "há 3 dias"), o tema numa pílula, o texto (quebras de linha mantidas, nunca HTML), a imagem com a descrição como texto alternativo (sem descrição: "Imagem enviada por {apelido}"). Ações: curtir (com o total), comentários (abre a lista e o campo "Escreva um comentário"), salvar ("Salvar"/"Salva") e, só nas dela, "Excluir" com a confirmação "Excluir esta publicação? Ela e os comentários somem para todas." (Excluir / Manter).
5. **Lateral:** "Um espaço de confiança, feito por nós", com a frase "Um espaço de mulheres em STEM para trocar com respeito. Ele fica melhor quando cada uma faz a sua parte." e os quatro combinados do quadro (o segundo: "Proteja quem não está aqui: não cite colegas, chefias ou empresas pelo nome.") e "Em breve: mentoras e círculos".
6. **Vazio:** "Ainda não há publicações em {tema}." e "Criar publicação"; em Salvas, "Você ainda não salvou nenhuma publicação." e "Toque no marcador de uma publicação para encontrá-la aqui depois."
7. **Mais publicações:** botão "Carregar mais" no fim quando há `proximo`.

Curtir e salvar são otimistas: mudam na hora e voltam se a chamada falhar, com o aviso "Não deu para salvar. Tente de novo." numa região `aria-live`. Publicar, comentar e excluir esperam a resposta, com o botão ocupado.

## Estados

- **Carregando:** esqueleto de três publicações.
- **Falha ao carregar:** o `FalhaDeConexao` de sempre.
- **Falha ao publicar:** o formulário continua preenchido, com o motivo: imagem grande ("A imagem passa de 5 MB."), formato ("Use PNG, JPG ou WebP."), conexão.
- **Publicação excluída por outra pessoa enquanto ela comenta:** 404 vira "Essa publicação foi excluída." e ela some do feed.
- **Sessão expirada (401):** o caminho das outras telas.

## Arquitetura

**Backend:** `domain/rede.py` (temas, limites, `normalizar_texto`); `adapters/imagem_da_rede.py` (validação pelos bytes e recodificação com Pillow; dependência nova); tabelas `publicacoes`, `imagens_da_rede`, `comentarios_da_rede`, `curtidas_da_rede`, `salvas_da_rede` com cascata a partir de `usuarias`; repositório SQL, serviço `application/rede.py`, rotas `adapters/rotas_rede.py`; cursor como o de conversas.

**Frontend:** `dominio/rede.ts` (temas, `quando(data, agora)`, limites); `aplicacao/rede/` (porta, provider, `useFeed`, `useComentarios`); `adaptadores/redeHttp.ts`; `ui/rede/` (`NovaPublicacao`, `Publicacao`, `Comentarios`, `FiltrosDaRede`, `LateralDaRede`); `ui/telas/Rede.tsx`; a aba deixa de ser `emBreve`.

## Testes

- **Backend:** texto vazio, só espaços ou acima do limite: 422; tema fora da lista: 422; imagem acima de 5 MB, GIF renomeado para `.png`, bytes que não são imagem e imagem gigante em pixels: 422; a imagem servida não tem EXIF nem GPS (foto de teste com GPS); excluir publicação de outra: 404 e nada some; feed paginado e filtrado; `salvas=true` só traz as dela; curtir duas vezes conta uma; apagar a conta apaga publicações, comentários (inclusive em publicações de outras), curtidas, salvas e imagens; o feed de uma não mostra `curtida`/`salva` da outra.
- **Frontend:** publicar sem texto ou sem tema mostra o que falta e não envia; imagem sem descrição usa "Imagem enviada por {apelido}" como texto alternativo; publicar com imagem manda `multipart` e mostra a publicação no topo do tema; curtir e salvar otimistas com reversão; comentar e excluir comentário; excluir publicação com confirmação; filtro Salvas e o vazio de Salvas; filtro na URL; texto com `<script>` aparece como texto; axe sem violações nos estados; 320 px sem rolagem lateral.

## Docs (no mesmo ciclo)

- `artemishub_docs`: em `requisitos.md`, um RF novo para a Rede (publicar, comentar, curtir, salvar e excluir) e outro, marcado "em breve", para moderação, denúncia e bloqueio; em `riscos.md`, o risco de exposição de dado pessoal em conteúdo publicado sem moderação, com a mitigação do MVP; `arquitetura/frontend.md` e `backend.md` com a tela e as rotas.
- ADR: não muda a arquitetura (Postgres do backend, mesmo padrão), mas a dependência nova (Pillow) e o primeiro arquivo guardado entram no README do backend.
- README do frontend (telas) e do backend (rotas e a imagem).
