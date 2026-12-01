import { describe, expect, it } from 'vitest';
import { blocosDoMarkdown, type Bloco, type Trecho } from './markdown';

/** Uma escrita curta da árvore, para os casos caberem numa linha. */
function escrito(trechos: Trecho[]): string {
  return trechos
    .map((trecho) => {
      if (trecho.tipo === 'texto') return trecho.texto;
      if (trecho.tipo === 'link') return `<a ${trecho.endereco}>${escrito(trecho.trechos)}</a>`;
      const marca = trecho.tipo === 'negrito' ? 'b' : 'i';
      return `<${marca}>${escrito(trecho.trechos)}</${marca}>`;
    })
    .join('');
}

function resumo(bloco: Bloco): string {
  if (bloco.tipo === 'paragrafo') return `p(${escrito(bloco.trechos)})`;
  if (bloco.tipo === 'titulo') return `h(${escrito(bloco.trechos)})`;
  const itens = bloco.itens.map(escrito).join('|');
  return bloco.ordenada ? `ol${bloco.inicio}(${itens})` : `ul(${itens})`;
}

const lido = (texto: string) => blocosDoMarkdown(texto).map(resumo);
const emLinha = (texto: string) => lido(texto).join('');

describe('blocosDoMarkdown: blocos', () => {
  it('separa parágrafos pela linha em branco e guarda as quebras de linha', () => {
    expect(lido('um\ndois\n\n\ntrês')).toEqual(['p(um\ndois)', 'p(três)']);
  });

  it('lê a resposta dos agentes: título em negrito, lista e fontes', () => {
    const resposta = [
      'A mediana é R$ 8.462,79 [RAIS].',
      '',
      '**Limites dos dados**',
      '- só emprego formal',
      '- diferença bruta',
      '',
      '**Fontes**',
      '- FONTE 1: Lei 14.611/2023, art. 2. https://example.com/lei_14.611?a_b=1',
      '- RAIS: Ministério do Trabalho, 2023.',
    ].join('\r\n');
    expect(lido(resposta)).toEqual([
      'p(A mediana é R$ 8.462,79 [RAIS].)',
      'p(<b>Limites dos dados</b>)',
      'ul(só emprego formal|diferença bruta)',
      'p(<b>Fontes</b>)',
      'ul(FONTE 1: Lei 14.611/2023, art. 2. <a https://example.com/lei_14.611?a_b=1>https://example.com/lei_14.611?a_b=1</a>|RAIS: Ministério do Trabalho, 2023.)',
    ]);
  });

  it.each([
    ['# Um\n###### Seis', ['h(Um)', 'h(Seis)']],
    ['#hashtag', ['p(#hashtag)']],
    ['####### sete', ['p(####### sete)']],
    ['- a\n* b\n+ c', ['ul(a|b|c)']],
    ['1. a\n2) b', ['ol1(a|b)']],
    ['3. a\n4. b', ['ol3(a|b)']],
    ['- a\n\n- b\n\nfim', ['ul(a|b)', 'p(fim)']],
    ['- a\n  continua\n- b', ['ul(a\ncontinua|b)']],
    ['1. a\n   - x\n2. b', ['ol1(a)', 'ul(x)', 'ol2(b)']],
    ['Ele nasceu em\n1990. Depois mudou', ['p(Ele nasceu em\n1990. Depois mudou)']],
    ['Passos:\n1. a', ['p(Passos:)', 'ol1(a)']],
    ['-5% e -sem espaço', ['p(-5% e -sem espaço)']],
    ['---\n> citação\n`código`', ['p(---\n> citação\n`código`)']],
    ['', []],
  ])('%j', (texto, esperado) => {
    expect(lido(texto)).toEqual(esperado);
  });
});

describe('blocosDoMarkdown: negrito, itálico e links', () => {
  it.each([
    ['**forte** e __também__', '<b>forte</b> e <b>também</b>'],
    ['*leve* e _também_', '<i>leve</i> e <i>também</i>'],
    ['***os dois***', '<b><i>os dois</i></b>'],
    ['**a *b* c**', '<b>a <i>b</i> c</b>'],
    ['**R$ 7.500**, (**50%**)', '<b>R$ 7.500</b>, (<b>50%</b>)'],
    ['**sem fim e *solto', '**sem fim e *solto'],
    ['a ** b ** c * d', 'a ** b ** c * d'],
    ['2*3*4 e nome_de_variavel', '2*3*4 e nome_de_variavel'],
    ['**um **dois**', '**um <b>dois</b>'],
    ['**** vazio', '**** vazio'],
    ['**não\natravessa**', '**não\natravessa**'],
  ])('ênfase em %j', (texto, esperado) => {
    expect(emLinha(texto)).toBe(`p(${esperado})`);
  });

  it.each([
    '[FONTE 1] e [RAIS]',
    '[FONTE 1], [FONTE 2] (ver a lei)',
    '[clique](javascript:alert(1))',
    '[clique](JAVASCRIPT:alert(1))',
    '[clique](data:text/html,oi)',
    '[clique](http://example.com)',
    '[clique](//example.com)',
    '[clique](/conta)',
    '![imagem](https://example.com/x.png)',
    '<img src=x onerror=alert(1)><script>alert(2)</script>',
    '&lt;b&gt; \\*',
  ])('%j fica literal', (texto) => {
    expect(emLinha(texto)).toBe(`p(${texto})`);
  });

  it.each([
    ['[a lei](https://example.com/lei).', '<a https://example.com/lei>a lei</a>.'],
    ['[**a** lei](https://example.com/Lei_(Brasil))', '<a https://example.com/Lei_(Brasil)><b>a</b> lei</a>'],
    ['**[a lei](https://example.com/l)**', '<b><a https://example.com/l>a lei</a></b>'],
    ['**https://example.com/a**', '<b><a https://example.com/a>https://example.com/a</a></b>'],
    ['_https://example.com/a_b_', '<i><a https://example.com/a_b>https://example.com/a_b</a></i>'],
    ['https://example.com/**x**', '<a https://example.com/**x>https://example.com/**x</a>**'],
    ['[RAIS](https://example.com/r)', '<a https://example.com/r>RAIS</a>'],
    ['[FONTE 1] (https://example.com/f)', '[FONTE 1] (<a https://example.com/f>https://example.com/f</a>)'],
  ])('link em %j', (texto, esperado) => {
    expect(emLinha(texto)).toBe(`p(${esperado})`);
  });
});

describe('blocosDoMarkdown: entrada hostil', () => {
  it.each([
    '*',
    '**',
    '_',
    '[',
    ']',
    '[a](',
    '[a](https://x',
    '[a](https://x(b)',
    '![',
    '*a ',
    '**a *b _c __d ',
    ' a* b_ c** ',
    'a*',
    'https://a.b/)',
    '# ',
    '- ',
    '- a\n  b\n',
    '1. ',
    ' ',
    '\n',
  ])('50 mil repetições de %j terminam depressa', (pedaco) => {
    const texto = pedaco.repeat(50_000);
    const inicio = performance.now();
    blocosDoMarkdown(texto);
    expect(performance.now() - inicio).toBeLessThan(1_000);
  });

  it('o aninhamento não cresce com a entrada', () => {
    const profundidade = (trechos: Trecho[]): number =>
      Math.max(0, ...trechos.map((trecho) => (trecho.tipo === 'texto' ? 0 : 1 + profundidade(trecho.trechos))));
    const [bloco] = blocosDoMarkdown(`${'**a *b _c __d '.repeat(1_000)}${' e__ f_ g* h**'.repeat(1_000)}`);
    expect(bloco?.tipo === 'paragrafo' && profundidade(bloco.trechos)).toBeLessThanOrEqual(5);
  });
});

describe('blocosDoMarkdown: o link com nome segue a mesma regra de endereço', () => {
  it.each([
    '[governo](https://www.gov.br@evil.example)',
    '[governo](https://u:s@example.com/a)',
    '[governo](https://example.com/‮a)',
    '[governo](https://www.gov.br​.evil.example)',
    '[governo](https://www.gov.br﻿.evil.example)',
  ])('%j fica literal', (texto) => {
    expect(emLinha(texto)).toBe(`p(${texto})`);
  });
});
