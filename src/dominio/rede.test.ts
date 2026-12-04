import { describe, expect, it } from 'vitest';
import {
  TEMAS,
  filtroDaUrl,
  oQueFalta,
  problemaDaImagem,
  quando,
  textoAlternativo,
  urlDoFiltro,
  LIMITE_DA_IMAGEM,
} from './rede';

const agora = new Date('2026-12-04T15:00:00-03:00');
const antes = (minutos: number) => new Date(agora.getTime() - minutos * 60_000);

describe('quando', () => {
  it.each([
    [0, 'agora'],
    [0.5, 'agora'],
    [1, 'há 1 minuto'],
    [59, 'há 59 minutos'],
    [60, 'há 1 hora'],
    [23 * 60, 'há 23 horas'],
  ])('%s minutos antes: %s', (minutos, texto) => {
    expect(quando(antes(minutos), agora)).toBe(texto);
  });

  it('a partir de 24 horas, pelo calendário: ontem', () => {
    expect(quando(antes(24 * 60), agora)).toBe('ontem');
    expect(quando(new Date('2026-12-03T00:00:00-03:00'), agora)).toBe('ontem');
  });

  it('dias, e a data a partir de 7 dias', () => {
    expect(quando(new Date('2026-12-01T10:00:00-03:00'), agora)).toBe('há 3 dias');
    expect(quando(new Date('2026-11-28T10:00:00-03:00'), agora)).toBe('há 6 dias');
    expect(quando(new Date('2026-11-27T10:00:00-03:00'), agora)).toBe('27 de nov.');
  });

  it('data no futuro (relógio adiantado) vira agora', () => {
    expect(quando(antes(-5), agora)).toBe('agora');
  });
});

describe('filtro na URL', () => {
  it.each([
    ['', { tipo: 'todos' }],
    ['?tema=trocas', { tipo: 'tema', tema: 'trocas' }],
    ['?tema=xyz', { tipo: 'todos' }],
    ['?salvas=1', { tipo: 'salvas' }],
  ])('%s', (busca, filtro) => {
    expect(filtroDaUrl(new URLSearchParams(busca))).toEqual(filtro);
  });

  it('ida e volta', () => {
    expect(urlDoFiltro({ tipo: 'todos' })).toBe('/rede');
    expect(urlDoFiltro({ tipo: 'tema', tema: 'mentoria' })).toBe('/rede?tema=mentoria');
    expect(urlDoFiltro({ tipo: 'salvas' })).toBe('/rede?salvas=1');
  });

  it('três temas, na ordem do quadro', () => {
    expect(TEMAS.map((t) => t.rotulo)).toEqual(['Carreira', 'Trocas', 'Mentoria']);
  });
});

describe('imagem', () => {
  it.each([
    [{ type: 'image/png', size: 1000 }, null],
    [{ type: 'image/jpeg', size: LIMITE_DA_IMAGEM }, null],
    [{ type: 'image/webp', size: 10 }, null],
    [{ type: 'image/gif', size: 10 }, 'formato'],
    [{ type: 'application/pdf', size: 10 }, 'formato'],
    [{ type: 'image/png', size: 5 * 1024 * 1024 + 1 }, 'tamanho'],
  ])('%o: %s', (arquivo, problema) => {
    expect(problemaDaImagem(arquivo)).toBe(problema);
  });

  it('texto alternativo', () => {
    expect(textoAlternativo('  Gráfico de barras ', 'Ana')).toBe('Gráfico de barras');
    expect(textoAlternativo(null, 'Ana')).toBe('Imagem enviada por Ana');
    expect(textoAlternativo('  ', 'Ana')).toBe('Imagem enviada por Ana');
  });
});

describe('oQueFalta', () => {
  it('as três frases do quadro', () => {
    expect(oQueFalta('  ', null)).toBe('Escreva o texto e escolha um tema.');
    expect(oQueFalta('', 'trocas')).toBe('Escreva o texto da publicação.');
    expect(oQueFalta('oi', null)).toBe('Escolha um tema.');
    expect(oQueFalta('oi', 'trocas')).toBeNull();
  });
});

describe('busca na URL', () => {
  it('lê ?busca= sem os espaços em volta e ignora busca vazia', () => {
    expect(filtroDaUrl(new URLSearchParams('busca=%20est%C3%A1gio%20'))).toEqual({ tipo: 'todos', busca: 'estágio' });
    expect(filtroDaUrl(new URLSearchParams('tema=trocas&busca=%20'))).toEqual({ tipo: 'tema', tema: 'trocas' });
  });

  it('escreve a busca junto com o tema ou as salvas', () => {
    expect(urlDoFiltro({ tipo: 'tema', tema: 'trocas', busca: 'estágio' })).toBe('/rede?tema=trocas&busca=est%C3%A1gio');
    expect(urlDoFiltro({ tipo: 'salvas', busca: 'a b' })).toBe('/rede?salvas=1&busca=a+b');
    expect(urlDoFiltro({ tipo: 'todos', busca: 'x' })).toBe('/rede?busca=x');
  });
});
