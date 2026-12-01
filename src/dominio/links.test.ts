import { describe, expect, it } from 'vitest';
import { partesDoTexto } from './links';

const links = (texto: string) => partesDoTexto(texto).filter((parte) => parte.link).map((parte) => parte.texto);
const inteiro = (texto: string) => partesDoTexto(texto).map((parte) => parte.texto).join('');

describe('partesDoTexto', () => {
  it.each([
    ['veja https://example.com/a?b=1&c=2#d.', 'https://example.com/a?b=1&c=2#d'],
    ['(https://example.com/a)', 'https://example.com/a'],
    ['[nome](https://example.com/a)', 'https://example.com/a'],
    ['https://example.com/Lei_(Brasil), e mais', 'https://example.com/Lei_(Brasil)'],
    ['<a href="https://example.com/x">', 'https://example.com/x'],
  ])('em %j só o endereço vira link', (texto, esperado) => {
    expect(links(texto)).toEqual([esperado]);
    expect(inteiro(texto)).toBe(texto);
  });

  it.each([
    'javascript:alert(1)',
    'http://example.com',
    'data:text/html,<script>alert(1)</script>',
    'www.example.com',
    'https://',
    'ftp://example.com',
  ])('%j não vira link', (texto) => {
    expect(links(texto)).toEqual([]);
    expect(inteiro(texto)).toBe(texto);
  });
});

describe('partesDoTexto com entrada hostil', () => {
  it.each(['*', '.', ')', ']', '('])('um endereço seguido de 50 mil "%s" termina depressa', (caractere) => {
    const texto = `https://example.com/a${caractere.repeat(50_000)}`;
    const inicio = performance.now();
    expect(inteiro(texto)).toBe(texto);
    expect(performance.now() - inicio).toBeLessThan(500);
  });
});

describe('endereço que engana não vira link', () => {
  it.each([
    'https://www.gov.br@evil.example',
    'https://usuaria:senha@example.com/a',
    'https://:senha@example.com',
    'https://example.com/‮gpj.exe',
    'https://www.gov.br​.evil.example',
    'https://www.gov.br﻿.evil.example',
    'https://example.com/a\u0007b',
    'https://example.com/a\u0085b',
    'https://exa­mple.com',
  ])('%j fica como texto, inteiro', (texto) => {
    expect(links(texto)).toEqual([]);
    expect(inteiro(texto)).toBe(texto);
  });

  it('um @ no caminho não é usuário e senha', () => {
    expect(links('https://example.com/@artemis?e=a@b')).toEqual(['https://example.com/@artemis?e=a@b']);
  });
});
