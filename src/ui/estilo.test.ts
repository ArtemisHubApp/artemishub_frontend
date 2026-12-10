import { describe, expect, it } from 'vitest';
import estilo from './estilo.css?raw';

const outrasFolhas = import.meta.glob<string>(['./**/*.css', '!./estilo.css'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

const componentes = import.meta.glob<string>(['./**/*.{ts,tsx}', '!./**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

const COR_LITERAL = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|oklch|oklab|lab|lch)\(/i;

function bloco(seletor: string): string {
  const inicio = estilo.indexOf(seletor);
  if (inicio < 0) throw new Error(`regra ${seletor} não encontrada`);
  return estilo.slice(inicio, estilo.indexOf('}', inicio));
}

describe('estilo.css', () => {
  it('a cor do foco vale em todo elemento, para a transição de cor nunca partir da cor do texto', () => {
    expect(bloco('*,')).toContain('outline-color: var(--color-foco)');
    expect(bloco(':focus-visible')).toContain('outline-offset');
  });

  it('abaixo de 64rem a rolagem reserva a altura da navegação inferior e a área segura', () => {
    expect(estilo).toMatch(/--spacing-navegacao:\s*[\d.]+rem;/);
    expect(bloco('@media (width < 64rem)')).toMatch(
      /scroll-padding-bottom:\s*calc\(var\(--spacing-navegacao\) \+ env\(safe-area-inset-bottom\)\)/,
    );
  });

  it.each(['@utility px-seguro', '@utility inset-x-seguro'])('%s respeita a área segura dos lados', (utilitario) => {
    const regra = estilo.slice(estilo.indexOf(utilitario), estilo.indexOf('\n}', estilo.indexOf(utilitario)));
    expect(regra).toContain('env(safe-area-inset-left)');
    expect(regra).toContain('env(safe-area-inset-right)');
  });

  it('carrega só os pesos de fonte usados', () => {
    expect(estilo.match(/@import '@fontsource\/[^']+'/g)).toEqual([
      "@import '@fontsource/dm-sans/latin-400.css'",
      "@import '@fontsource/dm-sans/latin-500.css'",
      "@import '@fontsource/dm-sans/latin-700.css'",
      "@import '@fontsource/dm-serif-display/latin-400.css'",
    ]);
  });

  it('o bloco claro repete o @theme, cor por cor, para o catálogo mostrar o claro dentro de uma página escura', () => {
    const cores = (texto: string) => [...texto.matchAll(/--color-[a-z-]+:\s*[^;]+;/g)].map(([linha]) => linha);
    expect(cores(bloco(":root,\n  [data-tema='claro'] {"))).toEqual(cores(bloco('@theme static {')));
  });

  it('no escuro o fundo é uma cor sólida, sem degradê, e os controles nativos ficam escuros', () => {
    expect(bloco("[data-tema='escuro'] {")).toContain('color-scheme: dark');
    expect(estilo).not.toMatch(/gradient|--imagem-do-fundo/);
  });

  it('nenhum componente usa o vermelho de ação como texto nem como borda solta (no escuro ele some)', () => {
    for (const [arquivo, conteudo] of Object.entries(componentes)) {
      expect(conteudo, arquivo).not.toMatch(/\b(text|ring|outline|decoration)-acao(?![-\w])/);
      // A borda vermelha só vale junto do fundo vermelho (o círculo marcado das opções).
      for (const linha of conteudo.split('\n').filter((l) => /\bborder-acao(?![-\w])/.test(l))) {
        expect(linha, arquivo).toMatch(/\bbg-acao\b/);
      }
    }
  });

  it('texto creme só sobre fundo que fica escuro nos dois temas (marca-escura, não marca)', () => {
    for (const [arquivo, conteudo] of Object.entries(componentes)) {
      for (const linha of conteudo.split('\n').filter((l) => l.includes('text-texto-sobre-acao'))) {
        expect(linha, arquivo).not.toMatch(/(^|[\s'"`:])bg-marca(?![-\w])/);
      }
    }
  });

  it('texto em destaque (rosa claro) só em número decorativo; sobre os painéis, texto-sobre-marca-suave', () => {
    for (const [arquivo, conteudo] of Object.entries(componentes)) {
      for (const linha of conteudo.split('\n').filter((l) => /\btext-destaque\b/.test(l))) {
        expect(linha, arquivo).toContain('aria-hidden="true"');
      }
    }
  });

  it('todo cartão com sombra leva a borda das peças (só aparece no escuro)', () => {
    for (const [arquivo, conteudo] of Object.entries(componentes)) {
      for (const linha of conteudo.split('\n').filter((l) => /\brounded-cartao\b.*\bshadow-cartao\b/.test(l))) {
        expect(linha, arquivo).toContain('ring-1 ring-inset ring-borda-peca');
      }
    }
  });

  it('gráficos e barras de progresso só usam tokens grafico- e faixa- (no escuro, 3:1 contra o cartão)', () => {
    const graficos = [
      './mercado/GraficoDaFaixa.tsx',
      './mercado/MulheresEHomens.tsx',
      './vagas/FaixaDaVaga.tsx',
      './inicio/CartaoDoAlvo.tsx',
      './onboarding/CartaoDeRetomar.tsx',
      './componentes/BarraDaFlecha.tsx',
      './entrada/MiniTelas.tsx',
    ];
    for (const arquivo of graficos) {
      const conteudo = componentes[arquivo] ?? '';
      expect(conteudo, arquivo).not.toBe('');
      // Peça com texto (etiqueta, balão) e cartão em volta não são gráfico.
      const pecas = conteudo.split('\n').filter((l) => !/\btext-|rounded-cartao/.test(l));
      for (const linha of pecas) {
        expect(linha, arquivo).not.toMatch(/\bbg-(acao|marca|destaque|superficie)(?![-\w])|\bborder-(acao|marca|destaque)(?![-\w])|from-superficie-suave/);
      }
    }
  });

  it('título em serifa não usa o rosa da marca: no escuro ele é quase branco (titulo ou titulo-marca)', () => {
    for (const [arquivo, conteudo] of Object.entries(componentes)) {
      // Fora o avatar com a inicial, num círculo.
      for (const linha of conteudo.split('\n').filter((l) => /\bfont-titulo\b/.test(l) && !/rounded-pilula/.test(l))) {
        expect(linha, arquivo).not.toMatch(/\btext-marca\b/);
      }
    }
  });

  it('nenhuma outra folha de estilo em src/ui tem cor fora dos tokens', () => {
    for (const [arquivo, conteudo] of Object.entries(outrasFolhas)) {
      expect(conteudo, arquivo).not.toMatch(COR_LITERAL);
    }
  });
});
