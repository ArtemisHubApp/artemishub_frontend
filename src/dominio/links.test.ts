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
