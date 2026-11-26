import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const raiz = resolve(import.meta.dirname, '../..');
const eslint = new ESLint({ cwd: raiz });

/** Lint de um arquivo de exemplo como se ele estivesse em `caminhoNoProjeto`. */
async function regrasVioladas(exemplo: string, caminhoNoProjeto: string): Promise<string[]> {
  const codigo = readFileSync(resolve(import.meta.dirname, 'exemplos', exemplo), 'utf8');
  const [resultado] = await eslint.lintText(codigo, { filePath: resolve(raiz, caminhoNoProjeto) });
  return (resultado?.messages ?? []).map((mensagem) => mensagem.ruleId ?? mensagem.message);
}

describe('lint reprova cor fora dos tokens em src/ui', () => {
  it.each([
    ['cor-hexadecimal.tsx', 'src/ui/componentes/Exemplo.tsx', 2],
    ['cor-funcional.tsx', 'src/ui/telas/Exemplo.tsx', 2],
    ['cor-em-modulo.ts', 'src/ui/navegacao/exemplo.ts', 1],
  ])('%s', async (exemplo, caminho, quantidade) => {
    expect(await regrasVioladas(exemplo, caminho)).toEqual(Array(quantidade).fill('no-restricted-syntax'));
  });

  it('aceita tokens, âncora interna e "#123" fora de contexto de cor', async () => {
    expect(await regrasVioladas('componente-correto.tsx', 'src/ui/componentes/Exemplo.tsx')).toEqual([]);
  });
});

describe('lint reprova dependência para fora da camada', () => {
  it.each([
    ['ui-importa-adaptador.tsx', 'src/ui/telas/Exemplo.tsx'],
    ['dominio-importa-react.ts', 'src/dominio/exemplo.ts'],
    ['dominio-importa-subcaminho-do-react.ts', 'src/dominio/exemplo.ts'],
    ['aplicacao-importa-adaptador.ts', 'src/aplicacao/exemplo.ts'],
  ])('import estático: %s', async (exemplo, caminho) => {
    expect(await regrasVioladas(exemplo, caminho)).toEqual(['no-restricted-imports']);
  });

  it.each([
    ['ui-importa-adaptador-dinamico.tsx', 'src/ui/telas/Exemplo.tsx'],
    ['aplicacao-importa-adaptador-dinamico.ts', 'src/aplicacao/exemplo.ts'],
    ['dominio-com-jsx.tsx', 'src/dominio/exemplo.tsx'],
  ])('sintaxe: %s', async (exemplo, caminho) => {
    expect(await regrasVioladas(exemplo, caminho)).toEqual(['no-restricted-syntax']);
  });

  it('fetch direto no domínio', async () => {
    expect(await regrasVioladas('dominio-usa-fetch.ts', 'src/dominio/exemplo.ts')).toEqual(['no-restricted-globals']);
  });

  it.each([
    ['aplicacao-usa-fetch-da-janela.ts', 'src/aplicacao/exemplo.ts'],
    ['ui-usa-fetch.tsx', 'src/ui/telas/Exemplo.tsx'],
  ])('fetch pela janela: %s', async (exemplo, caminho) => {
    expect(await regrasVioladas(exemplo, caminho)).toEqual(['no-restricted-properties']);
  });

  it('o adaptador pode usar fetch', async () => {
    expect(await regrasVioladas('dominio-usa-fetch.ts', 'src/adaptadores/api/exemplo.ts')).toEqual([]);
  });
});
