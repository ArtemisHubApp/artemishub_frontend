import { describe, expect, it } from 'vitest';
import estilo from './estilo.css?raw';

type Tema = 'claro' | 'escuro';
type Par = readonly [string, string];

const TEMAS: readonly Tema[] = ['claro', 'escuro'];

/** Texto (4,5:1) nos dois temas. */
const PARES_DE_TEXTO_E_FUNDO: readonly Par[] = [
  ['texto', 'fundo'],
  ['texto', 'fundo-alternativo'],
  ['texto', 'superficie'],
  ['texto', 'superficie-suave'],
  ['texto', 'destaque'],
  ['texto-suave', 'fundo'],
  ['texto-suave', 'superficie'],
  ['texto-suave', 'superficie-suave'],
  ['marca', 'fundo'],
  ['marca', 'superficie'],
  ['marca', 'superficie-suave'],
  ['marca', 'destaque'],
  ['titulo-marca', 'fundo'],
  ['titulo-marca', 'superficie'],
  ['titulo-marca', 'superficie-suave'],
  ['acao-texto', 'fundo'],
  ['acao-texto', 'superficie'],
  ['acao-texto', 'superficie-suave'],
  ['titulo', 'fundo'],
  ['titulo', 'superficie'],
  ['titulo', 'superficie-suave'],
  ['erro', 'fundo'],
  ['erro', 'superficie'],
  ['erro', 'superficie-suave'],
  ['texto-sobre-acao', 'acao'],
  ['texto-sobre-acao', 'marca-escura'],
  ['texto-sobre-acao', 'item-ativo'],
  // Estado ligado (Pílula, alvo marcado): texto da cor do fundo sobre a marca.
  ['fundo', 'marca'],
  // Texto secundário e etiquetas do painel da marca (Entrar).
  ['texto-sobre-marca-suave', 'marca-escura'],
  // Botões de contorno e suaves (#84): o texto sobre o fundo e o hover.
  ['acao-texto', 'botao-contorno'],
  ['acao-texto', 'botao-contorno-hover'],
  ['marca', 'botao-contorno'],
  ['marca', 'botao-contorno-hover'],
  ['marca', 'botao-suave'],
  ['marca', 'botao-suave-hover'],
];

/** Só no claro: o vermelho e a marca como fundo de texto creme, como o código usa até a troca de classes. */
const PARES_SO_DO_CLARO: readonly Par[] = [
  ['acao', 'fundo'],
  ['acao', 'superficie'],
  ['acao', 'superficie-suave'],
  ['texto-sobre-acao', 'marca'],
  ['destaque', 'marca'],
];

/** Elementos gráficos e bordas (3:1), só no escuro: no claro a borda das peças é transparente. */
const PARES_GRAFICOS_DO_ESCURO: readonly Par[] = [
  ['borda-peca', 'fundo'],
  ['borda-peca', 'superficie'],
  ['borda-peca', 'superficie-suave'],
  ['grafico-forte', 'superficie'],
  ['grafico-suave', 'superficie'],
  ['grafico-trilho', 'superficie'],
  ['grafico-faixa-inicio', 'superficie'],
  ['faixa-meio', 'superficie'],
  ['faixa-fim', 'superficie'],
  ['grafico-ponto', 'superficie'],
  ['grafico-contorno', 'superficie'],
  ['grafico-contorno-mediana', 'superficie'],
  // Os traços ficam sobre a faixa (P25 e P75) e sobre a barra fina da vaga (mediana).
  ['grafico-traco', 'grafico-faixa-inicio'],
  ['grafico-traco', 'faixa-meio'],
  ['grafico-traco', 'faixa-fim'],
  ['grafico-traco-mediana', 'grafico-trilho'],
];

/** O claro dos tokens de gráfico é o valor que o código usa hoje: o tema claro não muda. */
const GRAFICOS_NO_CLARO: Record<string, string> = {
  'grafico-forte': '#a60c0b',
  'grafico-suave': '#a60c0b',
  'grafico-trilho': '#e9cfd9',
  'grafico-faixa-inicio': '#f2e2e8',
  'grafico-ponto': '#53063a',
  'grafico-traco': '#ffffff',
  'grafico-contorno': '#8a6a78',
  'grafico-traco-mediana': '#53063a',
  'grafico-contorno-mediana': 'transparent',
};

/** Tokens de cor com o mesmo valor nos dois temas; todos os outros precisam do valor escuro. */
const IGUAIS_NOS_DOIS = [
  'acao',
  'texto-sobre-acao',
  'texto-sobre-marca-suave',
  'marca-escura',
  'borda-acao',
  'faixa-meio',
  'detalhe',
];

function bloco(abertura: string): string {
  const inicio = estilo.indexOf(abertura);
  if (inicio < 0) throw new Error(`bloco ${abertura} não encontrado em estilo.css`);
  return estilo.slice(inicio, estilo.indexOf('}', inicio));
}

const TEMA_CLARO = () => bloco('@theme static {');
const BLOCO_ESCURO = () => bloco("[data-tema='escuro'] {");

function coresDo(texto: string): Map<string, string> {
  return new Map(
    [...texto.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6}(?:[0-9a-f]{2})?|transparent);/gi)].map(
      ([, nome = '', valor = '']) => [nome, valor.toLowerCase()],
    ),
  );
}

function corDoToken(nome: string, tema: Tema): string {
  const cor = (tema === 'escuro' ? coresDo(BLOCO_ESCURO()).get(nome) : undefined) ?? coresDo(TEMA_CLARO()).get(nome);
  if (!cor) throw new Error(`token --color-${nome} sem cor no tema ${tema}`);
  return cor;
}

function luminancia(hex: string): number {
  const canais = [1, 3, 5].map((inicio) => parseInt(hex.slice(inicio, inicio + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = canais.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  if (a.length !== 7 || b.length !== 7) throw new Error(`contraste só de cor opaca: ${a} e ${b}`);
  const [clara, escura] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number];
  return (clara + 0.05) / (escura + 0.05);
}

const emCadaTema = (pares: readonly Par[]) => TEMAS.flatMap((tema) => pares.map(([a, b]) => [a, b, tema] as const));

describe('paleta', () => {
  it.each(emCadaTema(PARES_DE_TEXTO_E_FUNDO))('%s sobre %s passa de 4,5:1 no %s', (texto, fundo, tema) => {
    expect(contraste(corDoToken(texto, tema), corDoToken(fundo, tema))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(PARES_SO_DO_CLARO)('%s sobre %s passa de 4,5:1 no claro', (texto, fundo) => {
    expect(contraste(corDoToken(texto, 'claro'), corDoToken(fundo, 'claro'))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(emCadaTema(['fundo', 'fundo-alternativo', 'superficie', 'superficie-suave', 'destaque'].map((f) => ['foco', f] as const)))(
    'o contorno de %s tem 3:1 sobre %s no %s, o fundo em volta de todo elemento focável',
    (foco, fundo, tema) => {
      expect(contraste(corDoToken(foco, tema), corDoToken(fundo, tema))).toBeGreaterThanOrEqual(3);
    },
  );

  it.each(TEMAS)('a borda dos campos tem 3:1 sobre a superfície no %s', (tema) => {
    expect(contraste(corDoToken('borda-campo', tema), corDoToken('superficie', tema))).toBeGreaterThanOrEqual(3);
  });

  it.each(PARES_GRAFICOS_DO_ESCURO)('%s tem 3:1 sobre %s no escuro', (cor, fundo) => {
    expect(contraste(corDoToken(cor, 'escuro'), corDoToken(fundo, 'escuro'))).toBeGreaterThanOrEqual(3);
  });

  it.each([
    ['texto', 'fundo', 16.8],
    ['texto', 'superficie', 14.9],
    ['texto-suave', 'fundo', 8.8],
    ['texto-suave', 'superficie-suave', 6.7],
    ['borda-campo', 'superficie', 4.8],
    ['borda-campo', 'superficie-suave', 4.1],
  ] as const)('no escuro neutro, %s sobre %s dá %s:1', (cor, fundo, esperado) => {
    expect(contraste(corDoToken(cor, 'escuro'), corDoToken(fundo, 'escuro'))).toBeCloseTo(esperado, 1);
  });

  const CORES_DE_TIPO = ['tipo-curso', 'tipo-programa', 'tipo-projeto', 'tipo-evento'];
  it.each(
    CORES_DE_TIPO.flatMap((fundo) => [
      ['tipo-titulo', fundo, 'claro', 11],
      ['tipo-texto', fundo, 'claro', 6],
      ['tipo-titulo', fundo, 'escuro', 8],
      // 7,8:1 arredondado: #f4f2f3 sobre o evento dá 7,78.
      ['tipo-texto', fundo, 'escuro', 7.75],
    ] as const),
  )('na Academia, %s sobre %s no %s passa de %s:1', (texto, fundo, tema, minimo) => {
    expect(contraste(corDoToken(texto, tema), corDoToken(fundo, tema))).toBeGreaterThanOrEqual(minimo);
  });

  it.each(CORES_DE_TIPO)('no escuro, o anel do botão "Ver no site" tem 3:1 sobre %s', (fundo) => {
    expect(contraste(corDoToken('tipo-anel', 'escuro'), corDoToken(fundo, 'escuro'))).toBeGreaterThanOrEqual(3);
  });

  it('no claro o anel do botão "Ver no site" é transparente: o tema claro não muda', () => {
    expect(corDoToken('tipo-anel', 'claro')).toBe('transparent');
  });

  it.each([
    ['botao-contorno', 'superficie'],
    ['botao-contorno-hover', 'superficie-suave'],
    ['botao-suave', 'fundo'],
    ['botao-suave-hover', 'destaque'],
    ['borda-botao', 'borda-acao'],
  ] as const)('no claro %s é igual a %s, o valor de hoje', (botao, antigo) => {
    expect(corDoToken(botao, 'claro')).toBe(corDoToken(antigo, 'claro'));
  });

  it('no escuro os botões de contorno e suaves são ameixa e sem borda, para não sumir no fundo (#84)', () => {
    expect(corDoToken('botao-contorno', 'escuro')).toBe('#3d1f31');
    expect(corDoToken('botao-suave', 'escuro')).toBe('#3d1f31');
    expect(corDoToken('borda-botao', 'escuro')).toBe('transparent');
    expect(contraste(corDoToken('botao-contorno-hover', 'escuro'), corDoToken('botao-contorno', 'escuro'))).toBeGreaterThan(1.1);
  });

  it('no claro a borda das peças é transparente: o tema claro não muda', () => {
    expect(corDoToken('borda-peca', 'claro')).toBe('transparent');
  });

  it.each(Object.entries(GRAFICOS_NO_CLARO))('%s no claro é %s, o valor de hoje', (token, valor) => {
    expect(corDoToken(token, 'claro')).toBe(valor);
  });

  it('todo token de cor do claro tem valor no escuro ou está em IGUAIS_NOS_DOIS', () => {
    const escuro = coresDo(BLOCO_ESCURO());
    const faltando = [...coresDo(TEMA_CLARO()).keys()].filter((nome) => !escuro.has(nome) && !IGUAIS_NOS_DOIS.includes(nome));
    expect(faltando).toEqual([]);
  });

  it('nenhum token de IGUAIS_NOS_DOIS tem valor diferente no escuro', () => {
    const escuro = coresDo(BLOCO_ESCURO());
    expect(IGUAIS_NOS_DOIS.filter((nome) => escuro.has(nome))).toEqual([]);
  });
});
