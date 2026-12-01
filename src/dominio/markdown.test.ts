import { describe, expect, it } from 'vitest';
import { blocosDoMarkdown, type Bloco, type Trecho } from './markdown';

/** Uma escrita curta da árvore, para os casos caberem numa linha. */
function escrito(trechos: Trecho[]): string {
  return trechos
    .map((trecho) => {
      if (trecho.tipo === 'texto') return trecho.texto;
      if (trecho.tipo === 'link') {
        const dominio = trecho.dominio ? ` (${trecho.dominio})` : '';
        return `<a ${trecho.endereco}>${escrito(trecho.trechos)}${dominio}</a>`;
      }
      const marca = trecho.tipo === 'negrito' ? 'b' : 'i';
      return `<${marca}>${escrito(trecho.trechos)}</${marca}>`;
    })
    .join('');
}

function resumo(bloco: Bloco): string {
  if (bloco.tipo === 'paragrafo') return `p(${escrito(bloco.trechos)})`;
  if (bloco.tipo === 'titulo') return `h(${escrito(bloco.trechos)})`;
  const itens = bloco.itens.map(({ numero, trechos }) => `${numero === undefined ? '' : `${numero}=`}${escrito(trechos)}`);
  return `${bloco.ordenada ? 'ol' : 'ul'}(${itens.join('|')})`;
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
    ['1. a\n2) b', ['ol(1=a|2=b)']],
    ['3. a\n4. b', ['ol(3=a|4=b)']],
    ['5. inciso\n7. outro\n7. repetido', ['ol(5=inciso|7=outro|7=repetido)']],
    ['- a\n\n- b\n\nfim', ['ul(a|b)', 'p(fim)']],
    ['- a\n  continua\n- b', ['ul(a\ncontinua|b)']],
    ['1. a\n   - x\n2. b', ['ol(1=a)', 'ul(x)', 'ol(2=b)']],
    ['Ele nasceu em\n1990. Depois mudou', ['p(Ele nasceu em\n1990. Depois mudou)']],
    ['Passos:\n1. a', ['p(Passos:)', 'ol(1=a)']],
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
    ['[a lei](https://example.com/lei).', '<a https://example.com/lei>a lei (example.com)</a>.'],
    ['[**a** lei](https://example.com/Lei_(Brasil))', '<a https://example.com/Lei_(Brasil)><b>a</b> lei (example.com)</a>'],
    ['**[a lei](https://example.com/l)**', '<b><a https://example.com/l>a lei (example.com)</a></b>'],
    ['**https://example.com/a**', '<b><a https://example.com/a>https://example.com/a</a></b>'],
    ['_https://example.com/a_b_', '<i><a https://example.com/a_b>https://example.com/a_b</a></i>'],
    ['https://example.com/**x**', '<a https://example.com/**x>https://example.com/**x</a>**'],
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

describe('blocosDoMarkdown: o nome do link não pode enganar', () => {
  const solto = (endereco: string) => `<a ${endereco}>${endereco}</a>`;

  it.each([
    ['FONTE 1', 'FONTE 1'],
    ['Fonte 1, 2', 'Fonte 1, 2'],
    ['fonte 01', 'fonte 01'],
    ['RAIS', 'RAIS'],
    ['**RAIS**', '<b>RAIS</b>'],
  ])('a citação [%s](url) fica como citação; só o endereço vira link', (nome, lidoNaTela) => {
    expect(emLinha(`[${nome}](https://example.com/f)`)).toBe(`p([${lidoNaTela}](${solto('https://example.com/f')}))`);
  });

  it.each([
    'https://www.gov.br',
    'www.gov.br',
    'gov.br',
    'Acesse gov.br aqui',
    '**gov.br**',
    '(gov.br).',
    'gov\u200B.br',
    'www.gov.br@evil.example',
    'http://gov.br/lei',
    'g\u043Ev.br',
  ])('o nome %j parece outro destino: vale o endereço', (nome) => {
    expect(emLinha(`[${nome}](https://evil.example/x)`)).toBe(`p(${solto('https://evil.example/x')})`);
  });

  it.each([
    ['planalto.gov.br', 'https://www.planalto.gov.br/l', 'www.planalto.gov.br'],
    ['Lei nº 14.611, art. 2', 'https://example.com/l', 'example.com'],
    ['Ministério do Trabalho', 'https://example.com/r', 'example.com'],
    ['👩\u200D💻 Mulheres em STEM', 'https://example.com/m', 'example.com'],
  ])('o nome %j fica, com o domínio do destino junto', (nome, endereco, dominio) => {
    expect(emLinha(`[${nome}](${endereco})`)).toBe(`p(<a ${endereco}>${nome} (${dominio})</a>)`);
  });

  it('mostra o domínio como o navegador o lê', () => {
    expect(emLinha('[governo](https://g\u043Ev.br/)')).toContain('(xn--');
  });

  it('o nome que é o próprio endereço não repete o domínio', () => {
    expect(emLinha('[https://example.com/a](https://example.com/a)')).toBe(`p(${solto('https://example.com/a')})`);
  });

  it.each([
    '\u200B',
    '\u2060\u00AD',
    '\u3164',
    '\u2800',
    '\u202Egov',
    'a\u2066b',
    'a\u200Fb',
  ])('o nome invisível ou com controle de direção %j deixa tudo literal', (nome) => {
    const texto = `[${nome}](https://example.com/a)`;
    expect(emLinha(texto)).toBe(`p(${texto})`);
  });

  it.each(['a.', 'a.b ', 'gov.br ', '://', '* ', 'x@'])('um nome com 50 mil "%s" termina depressa', (pedaco) => {
    const inicio = performance.now();
    blocosDoMarkdown(`[${pedaco.repeat(50_000)}](https://example.com/a)`);
    expect(performance.now() - inicio).toBeLessThan(1_000);
  });
});
