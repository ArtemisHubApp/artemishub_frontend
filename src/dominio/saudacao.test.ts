import { describe, expect, it } from 'vitest';
import { comoChamar, saudacao } from './saudacao';

describe('saudacao', () => {
  it.each([
    [0, 'Boa noite'],
    [4, 'Boa noite'],
    [5, 'Bom dia'],
    [11, 'Bom dia'],
    [12, 'Boa tarde'],
    [17, 'Boa tarde'],
    [18, 'Boa noite'],
    [23, 'Boa noite'],
  ])('às %i h é "%s"', (hora, esperada) => {
    expect(saudacao(hora)).toBe(esperada);
  });
});

describe('comoChamar', () => {
  it.each([
    ['teste', 'Teste'],
    ['ísis', 'Ísis'],
    ['maria clara', 'Maria Clara'],
    ['McKenzie', 'McKenzie'],
    ['JULI', 'JULI'],
    ['🌷 bia', '🌷 Bia'],
  ])('"%s" vira "%s"', (nome, esperado) => {
    expect(comoChamar(nome)).toBe(esperado);
  });
});
