import { describe, expect, it } from 'vitest';
import estilo from './estilo.css?raw';

const outrasFolhas = import.meta.glob<string>(['./**/*.css', '!./estilo.css'], {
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

  it('no escuro o body usa o brilho roxo e os controles nativos ficam escuros', () => {
    const escuro = bloco("[data-tema='escuro'] {");
    expect(escuro).toContain('color-scheme: dark');
    expect(escuro).toContain('--imagem-do-fundo: radial-gradient(1200px 700px at 85% -10%, #3a0a2c 0%, #140a13 60%)');
    expect(bloco(":root,\n  [data-tema='claro'] {")).toContain('--imagem-do-fundo: none');
    expect(bloco('  body {')).toContain('background-image: var(--imagem-do-fundo)');
  });

  it('nenhuma outra folha de estilo em src/ui tem cor fora dos tokens', () => {
    for (const [arquivo, conteudo] of Object.entries(outrasFolhas)) {
      expect(conteudo, arquivo).not.toMatch(COR_LITERAL);
    }
  });
});
