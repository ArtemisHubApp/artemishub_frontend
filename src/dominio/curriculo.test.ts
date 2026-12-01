import { describe, expect, it } from 'vitest';
import { arquivoGrandeDemais, dataPorExtenso, prepararParaGuardar, TAMANHO_MAXIMO, textoInvalido, type Trecho } from './curriculo';

const trecho = (categoria: Trecho['categoria'], texto: string): Trecho => ({ categoria, texto });

describe('currículo', () => {
  it('aceita até 10 MB', () => {
    expect(arquivoGrandeDemais(TAMANHO_MAXIMO)).toBe(false);
    expect(arquivoGrandeDemais(10 * 1024 * 1024 + 1)).toBe(true);
  });

  it('manda retirar o nome e o endereço marcados e tudo o que é sempre retirado', () => {
    const trechos = [
      trecho('nome', 'Ana Exemplo'),
      trecho('endereco', 'Rua Exemplo, 100'),
      trecho('email', 'anaGexample.com'),
      trecho('cpf', '000.000.000-00'),
    ];
    const pronto = prepararParaGuardar('texto', trechos, new Set(['Ana Exemplo']));
    expect(pronto).toEqual({ texto: 'texto', retirar: ['Ana Exemplo', 'anaGexample.com', '000.000.000-00'] });
  });

  it('não repete trechos', () => {
    const trechos = [trecho('telefone', '(00) 0000-0000'), trecho('telefone', '(00) 0000-0000')];
    expect(prepararParaGuardar('x', trechos, new Set()).retirar).toEqual(['(00) 0000-0000']);
  });

  it('acima de 20 trechos, o excedente já sai do texto', () => {
    const trechos = Array.from({ length: 22 }, (_, i) => trecho('email', `e${i}@example.com`));
    const pronto = prepararParaGuardar('a e20@example.com b e21@example.com', trechos, new Set());
    expect(pronto.retirar).toHaveLength(20);
    expect(pronto.texto).toBe('a [retirado] b [retirado]');
  });

  it('texto vazio ou longo demais não pode ser guardado; emoji conta como um', () => {
    expect(textoInvalido('  ')).toBe(true);
    expect(textoInvalido('😀'.repeat(30_000))).toBe(false);
    expect(textoInvalido('a'.repeat(30_001))).toBe(true);
  });

  it('escreve a data por extenso, com 1º', () => {
    expect(dataPorExtenso('2026-12-01T12:00:00Z')).toBe('1º de dezembro de 2026');
    expect(dataPorExtenso('2026-12-11T12:00:00Z')).toBe('11 de dezembro de 2026');
  });
});
