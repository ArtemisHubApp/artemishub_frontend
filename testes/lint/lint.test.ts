import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const raiz = resolve(import.meta.dirname, '../..');
const eslint = new ESLint({ cwd: raiz });

async function regrasVioladas(exemplo: string, caminhoNoProjeto: string): Promise<string[]> {
  const codigo = readFileSync(resolve(import.meta.dirname, 'exemplos', exemplo), 'utf8');
  const [resultado] = await eslint.lintText(codigo, { filePath: resolve(raiz, caminhoNoProjeto) });
  return (resultado?.messages ?? []).map((mensagem) => mensagem.ruleId ?? mensagem.message);
}

describe('lint reprova import para fora da camada e cor hexadecimal', () => {
  it('cor hexadecimal em componente', async () => {
    expect(await regrasVioladas('cor-hexadecimal.tsx', 'src/ui/componentes/Exemplo.tsx')).toEqual([
      'no-restricted-syntax',
      'no-restricted-syntax',
    ]);
  });

  it.each([
    ['ui-importa-adaptador.tsx', 'src/ui/telas/Exemplo.tsx'],
    ['dominio-importa-react.ts', 'src/dominio/exemplo.ts'],
    ['aplicacao-importa-adaptador.ts', 'src/aplicacao/exemplo.ts'],
  ])('%s', async (exemplo, caminho) => {
    expect(await regrasVioladas(exemplo, caminho)).toEqual(['no-restricted-imports']);
  });

  it('aceita componente com tokens e âncora interna', async () => {
    expect(await regrasVioladas('componente-correto.tsx', 'src/ui/componentes/Exemplo.tsx')).toEqual([]);
  });
});
