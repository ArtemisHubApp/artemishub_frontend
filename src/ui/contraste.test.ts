import { describe, expect, it } from 'vitest';
import estilo from './estilo.css?raw';

const PARES_DE_TEXTO_E_FUNDO: ReadonlyArray<readonly [string, string]> = [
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
  ['acao', 'fundo'],
  ['acao', 'superficie'],
  ['acao', 'superficie-suave'],
  ['texto-sobre-acao', 'acao'],
  ['texto-sobre-acao', 'marca'],
  // Texto secundário e etiquetas do painel de destaques de Entrar.
  ['destaque', 'marca'],
];

function corDoToken(nome: string): string {
  const achado = new RegExp(`--color-${nome}:\\s*(#[0-9a-f]{6});`, 'i').exec(estilo);
  if (!achado?.[1]) throw new Error(`token --color-${nome} sem cor hexadecimal de 6 dígitos`);
  return achado[1];
}

function luminancia(hex: string): number {
  const canais = [1, 3, 5].map((inicio) => parseInt(hex.slice(inicio, inicio + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = canais.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  const [clara, escura] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number];
  return (clara + 0.05) / (escura + 0.05);
}

describe('paleta', () => {
  it.each(PARES_DE_TEXTO_E_FUNDO)('todos os pares de texto e fundo da paleta passam de 4,5:1 (%s sobre %s)', (texto, fundo) => {
    expect(contraste(corDoToken(texto), corDoToken(fundo))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(['fundo', 'fundo-alternativo', 'superficie', 'superficie-suave', 'destaque'])(
    'o contorno de foco tem 3:1 sobre %s, o fundo em volta de todo elemento focável',
    (fundo) => {
      expect(contraste(corDoToken('foco'), corDoToken(fundo))).toBeGreaterThanOrEqual(3);
    },
  );

  it('a borda dos campos tem 3:1 sobre a superfície', () => {
    expect(contraste(corDoToken('borda-campo'), corDoToken('superficie'))).toBeGreaterThanOrEqual(3);
  });
});
