import { describe, expect, it } from 'vitest';
import { normalizarNome, problemaNaSenha, problemaNoNome } from './cadastro';

describe('problemaNoNome', () => {
  it.each(['', '   ', '  '])('%j está vazio', (nome) => {
    expect(problemaNoNome(nome)).toBe('vazio');
  });

  it('41 caracteres é longo demais; 40 vale', () => {
    expect(problemaNoNome('a'.repeat(41))).toBe('longo');
    expect(problemaNoNome('a'.repeat(40))).toBeNull();
  });

  it('conta como o backend: sem as pontas, espaços repetidos viram um e emoji conta um', () => {
    expect(problemaNoNome(`  ${'a'.repeat(20)}     ${'b'.repeat(19)}  `)).toBeNull();
    expect(problemaNoNome('🌙'.repeat(40))).toBeNull();
    expect(problemaNoNome('é'.normalize('NFD').repeat(40))).toBeNull();
  });
});

describe('problemaNaSenha', () => {
  it.each([
    [7, 'tamanho'],
    [8, null],
    [128, null],
    [129, 'tamanho'],
  ])('%i caracteres', (tamanho, esperado) => {
    expect(problemaNaSenha('s'.repeat(tamanho))).toBe(esperado);
  });
});

describe('normalizarNome', () => {
  it('como o backend: NFC, sem as pontas e com um espaço só', () => {
    expect(normalizarNome('  Ana   Clara  ')).toBe('Ana Clara');
    expect(normalizarNome('é'.normalize('NFD'))).toBe('é');
  });
});
