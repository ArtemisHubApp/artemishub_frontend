import { describe, expect, it } from 'vitest';
import { iniciais } from './iniciais';

describe('iniciais', () => {
  it.each([
    ['Juliana', 'J'],
    ['ana clara', 'AC'],
    ['Maria da Silva', 'MS'],
    ['  Bia   Souza  ', 'BS'],
    ['érica Ângela', 'ÉÂ'],
    ['É'.normalize('NFD'), 'É'.normalize('NFD')],
    ['Ju 🌙', 'J'],
    ['👩‍🔬', '👩‍🔬'],
    ['👩‍🔬 Ana', 'A'],
    ['🇧🇷🌙', '🇧🇷'],
    ['𝒜na', '𝒜'],
    ['小明', '小'],
    ['', ''],
  ])('de %j é %j, sem cortar caractere ao meio', (nome, esperado) => {
    expect(iniciais(nome)).toBe(esperado);
  });
});
