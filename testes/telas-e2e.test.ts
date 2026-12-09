import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EXCECOES, TELAS, telasAuditadas } from '../e2e/telas';
import { CAMINHO_DA_REDE } from '../src/dominio/rede';

const CAMINHOS = { CAMINHO_DA_REDE } as Record<string, string>;
const lerConstantes = (arquivo: string) => {
  const fonte = readFileSync(arquivo, 'utf8');
  for (const [, nome, valor] of fonte.matchAll(/export const (CAMINHO_\w+) = '([^']+)'/g))
    CAMINHOS[nome ?? ''] = valor ?? '';
};
lerConstantes('src/ui/navegacao/caminhos.ts');
lerConstantes('src/ui/navegacao/abas.ts');

/** Caminhos de `<Route path=...>` do App, mais as abas "em breve" que ele monta em laço. */
function rotasDoApp(): string[] {
  const app = readFileSync('src/ui/App.tsx', 'utf8');
  const rotas = [...app.matchAll(/path=\{?(?:`\$\{(\w+)\}[^`]*`|(\w+)|"([^"]+)")\}?/g)]
    .map(([, comTemplate, constante, literal]) =>
      comTemplate ? CAMINHOS[comTemplate] : constante ? CAMINHOS[constante] : literal,
    )
    .filter((caminho): caminho is string => Boolean(caminho) && caminho !== '*');
  const abas = readFileSync('src/ui/navegacao/abas.ts', 'utf8');
  const emBreve = [...abas.matchAll(/caminho: '([^']+)'.*emBreve: true/g)].map(([, caminho]) => caminho ?? '');
  return [...rotas, ...emBreve];
}

describe('telas auditadas pela acessibilidade na CI', () => {
  it('toda rota do App está em TELAS ou em EXCECOES', () => {
    const cobertas = new Set([
      ...TELAS.map((tela) => tela.caminho.replace(/\/[0-9a-f-]{36}$/, '')),
      ...EXCECOES.map((e) => e.caminho),
    ]);
    const faltam = rotasDoApp().filter((rota) => !cobertas.has(rota));
    expect(faltam, 'rotas sem linha em e2e/telas.ts').toEqual([]);
  });

  it('as rotas lidas do App são as esperadas (o leitor não ficou cego)', () => {
    expect(rotasDoApp()).toEqual(expect.arrayContaining(['/entrar', '/alvos', '/rede', '/boas-vindas', '/academia']));
  });

  it('toda exceção tem motivo', () => {
    expect(EXCECOES.filter((excecao) => excecao.motivo.trim() === '')).toEqual([]);
  });

  it('TELAS não repete caminho', () => {
    const caminhos = TELAS.map((tela) => tela.caminho);
    expect(new Set(caminhos).size).toBe(caminhos.length);
  });

  it('Entrar tem o estado "formulário no celular", só nos projetos de celular', () => {
    const estado = telasAuditadas().find((tela) => tela.nome === 'Entrar (formulário no celular)');
    expect(estado?.caminho).toBe('/entrar');
    expect(estado?.titulo).toBe('Mire mais alto na sua carreira');
    expect(estado?.projetos).toEqual(['celular', 'safari-celular']);
    expect(estado?.preparar).toBeTypeOf('function');
  });

  it('telasAuditadas começa por todas as TELAS, na ordem, e os nomes não se repetem', () => {
    const auditadas = telasAuditadas();
    expect(auditadas.slice(0, TELAS.length).map((tela) => tela.nome)).toEqual(TELAS.map((tela) => tela.nome));
    const nomes = auditadas.map((tela) => tela.nome);
    expect(new Set(nomes).size).toBe(nomes.length);
  });
});
