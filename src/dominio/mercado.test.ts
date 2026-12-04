import { describe, expect, it } from 'vitest';
import {
  ancoraDaEtiqueta,
  comArtigo,
  comPreposicao,
  diferencaEntreMulheresEHomens,
  escala,
  formatarReais,
  lerReais,
  mascararReais,
  rotulosQueCabem,
  veredito,
} from './mercado';

const FAIXA = { p25: 3900, p50: 4800, p75: 6200 };

describe('lerReais e mascararReais', () => {
  it.each([
    ['', null],
    ['abc', null],
    ['0', null],
    ['000', null],
    ['2000', 2000],
    ['R$ 2.500', 2500],
    ['0012', 12],
    ['123456789', 1234567],
  ])('lerReais(%j) → %j', (texto, valor) => {
    expect(lerReais(texto)).toBe(valor);
  });

  it('a máscara formata em reais enquanto digita', () => {
    expect(mascararReais('2000')).toBe('R$ 2.000');
    expect(mascararReais('R$ 2.0005')).toBe('R$ 20.005');
    expect(mascararReais('')).toBe('');
    expect(mascararReais('R$ ')).toBe('');
  });

  it('formatarReais sem centavos', () => {
    expect(formatarReais(4800)).toBe('R$ 4.800');
    expect(formatarReais(3899.6)).toBe('R$ 3.900');
  });
});

describe('escala', () => {
  it('sem salário, a faixa ocupa o meio com folga dos dois lados', () => {
    const pos = escala(FAIXA, null);
    expect(pos.p25).toBeCloseTo(22, 0);
    expect(pos.p50).toBeCloseTo(44, 0);
    expect(pos.p75).toBeCloseTo(78, 0);
    expect(pos.salario).toBeNull();
  });

  it.each([
    [2000, 8, 42],
    [2500, 9, 37],
    [4000, 25, 22],
    [9000, 93, 14],
  ])('com R$ %i a escala se estende e mostra a distância real', (salario, voce, p25) => {
    const pos = escala(FAIXA, salario);
    expect(pos.salario).toBeCloseTo(voce, 0);
    expect(pos.p25).toBeCloseTo(p25, 0);
  });

  it('salário muito fora encosta na ponta', () => {
    expect(escala(FAIXA, 50_000).salario).toBe(100);
    expect(escala(FAIXA, 100).salario).toBe(0);
  });
});

describe('ancoraDaEtiqueta', () => {
  it.each([
    [5, 'inicio'],
    [12, 'meio'],
    [50, 'meio'],
    [88, 'meio'],
    [95, 'fim'],
  ] as const)('%i%% → %s', (pos, ancora) => {
    expect(ancoraDaEtiqueta(pos)).toBe(ancora);
  });
});

describe('rotulosQueCabem', () => {
  it('esconde a mediana quando encosta num percentil', () => {
    expect(rotulosQueCabem({ p25: 22, p50: 44, p75: 78 })).toEqual({ p25: true, p50: true, p75: true });
    expect(rotulosQueCabem({ p25: 7, p50: 15, p75: 26 })).toEqual({ p25: true, p50: false, p75: true });
  });
});

describe('veredito', () => {
  it.each([
    [2500, '48% abaixo', ' da mediana. Há espaço para pedir um ajuste, e esses dados sustentam o pedido.'],
    [4300, '10% abaixo', ' da mediana. A mediana é uma boa meta para a próxima conversa.'],
    [4850, 'na mediana', ' deste recorte.'],
    [5500, '15% acima', ' da mediana. Você está na metade de cima da faixa.'],
    [8000, '67% acima', ' da mediana. Seu salário está entre os mais altos deste recorte.'],
  ])('R$ %i → "%s"', (salario, destaque, resto) => {
    expect(veredito(FAIXA, salario)).toEqual({ destaque, resto });
  });
});

describe('comPreposicao', () => {
  it.each([
    ['BA', 'na Bahia'],
    ['SP', 'em São Paulo'],
    ['RJ', 'no Rio de Janeiro'],
    ['DF', 'no Distrito Federal'],
    ['BR', 'no Brasil'],
  ])('%s → %s', (uf, texto) => {
    expect(comPreposicao(uf)).toBe(texto);
  });
});

describe('comArtigo', () => {
  it.each([
    ['BA', 'a Bahia'],
    ['SP', 'São Paulo'],
    ['RJ', 'o Rio de Janeiro'],
  ])('%s → %s', (uf, texto) => {
    expect(comArtigo(uf)).toBe(texto);
  });
});

describe('diferencaEntreMulheresEHomens', () => {
  it('quanto a mediana delas fica abaixo da deles, em % da deles', () => {
    expect(diferencaEntreMulheresEHomens({ p25: 0, p50: 4400, p75: 0 }, { p25: 0, p50: 4900, p75: 0 })).toBe(10);
    expect(diferencaEntreMulheresEHomens({ p25: 0, p50: 5000, p75: 0 }, { p25: 0, p50: 4000, p75: 0 })).toBe(-25);
  });
});
