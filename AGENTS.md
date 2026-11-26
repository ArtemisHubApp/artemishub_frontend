# AGENTS.md: artemishub_frontend

As regras de SDD, Git, kanban e código limpo valem para todos os repos e moram no
[artemishub_orchestration](https://github.com/ArtemisHubApp/artemishub_orchestration) (`AGENTS.md` e a skill
`artemis-sdd`). Aqui ficam só as particularidades deste repo. Skills nunca são copiadas para cá.

## Camadas

`src/ui` → `src/aplicacao` → `src/dominio`, com `src/adaptadores` implementando as portas da aplicação.
`src/main.tsx` é o único lugar que liga tudo. O ESLint (`eslint.config.js`) reprova import que aponta para fora:

- `dominio`: sem React, sem `fetch`, sem tipo gerado; não importa outras camadas.
- `aplicacao`: só domínio e React (sem `react-router`, sem adaptadores, sem `ui`).
- `adaptadores`: cliente HTTP e `api/tipos.gen.ts`; nunca `ui`.
- `ui`: `componentes` (visuais, tudo por props), `telas` (montam componentes e chamam hooks) e `catalogo`; nunca adaptadores.

## Visual

- Cores, fontes, raios e sombras só como tokens em `src/ui/estilo.css`; cor hexadecimal em `.tsx` de `src/ui` reprova no lint.
- Peça nova entra primeiro no catálogo (`/catalogo`, só em desenvolvimento); um teste falha se faltar algum componente nele.
- Detalhes em [docs/design-system.md](docs/design-system.md).

## Comandos

```bash
npm ci
npm run lint
npm run tipos:conferir
npm test -- --run
npm run build
```

Tudo isso roda no CI (`.github/workflows/ci.yml`), além do título do PR, do gitleaks e da checagem de skills locais.
Os tipos da API vêm de `contratos/openapi.json`, copiado do backend: `npm run tipos` gera de novo.

## Cuidados

- Dados de teste só com `@example.com`. Nada de token, e-mail ou mensagem no console.
- Versões das dependências fixas no `package.json`, sem `^` nem `~`.
