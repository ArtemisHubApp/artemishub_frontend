import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import type { ChaveDoDestaque } from './destaques';
import { MiniTela } from './MiniTelas';

const CHAVES: ChaveDoDestaque[] = ['salarios', 'oraculo', 'rede', 'dados'];
const TAMANHOS = [false, true];

describe('MiniTela', () => {
  it.each(CHAVES.flatMap((chave) => TAMANHOS.map((compacta) => [chave, compacta] as const)))(
    '%s (compacta: %s) é decorativa, tem a etiqueta "Exemplo" e nenhuma imagem',
    async (chave, compacta) => {
      const { container } = render(<MiniTela chave={chave} compacta={compacta} />);
      const raiz = container.firstElementChild;
      expect(raiz?.getAttribute('aria-hidden')).toBe('true');
      expect(raiz?.textContent).toContain('Exemplo');
      expect(container.querySelector('img')).toBeNull();
      expect(await violacoesDeAcessibilidade(container)).toEqual([]);
    },
  );

  it.each(TAMANHOS)('com compacta %s, os cartões são creme sobre o painel, sem o cartão branco, e "Exemplo" fica no canto', (compacta) => {
    const { container } = render(<MiniTela chave="salarios" compacta={compacta} />);
    expect(container.querySelector('.bg-superficie')).toBeNull();
    expect(container.querySelector('.bg-fundo')).not.toBeNull();
    const etiqueta = [...container.querySelectorAll('span')].find((span) => span.textContent === 'Exemplo');
    expect(etiqueta?.className).toContain('absolute');
  });

  it('a de salário cita a fonte como "RAIS", sem o ano, com os valores do quadro', () => {
    const { container } = render(<MiniTela chave="salarios" compacta={false} />);
    expect(container.textContent).toContain('R$ 4.800');
    expect(container.textContent).toContain('Metade ganha entre R$ 3.900 e R$ 6.200 · RAIS');
    expect(container.textContent).not.toContain('2025');
  });

  it('a versão compacta de salário usa o texto do celular', () => {
    const { container } = render(<MiniTela chave="salarios" compacta />);
    expect(container.textContent).toContain('R$ 3.900 a R$ 6.200 · RAIS');
    expect(container.textContent).not.toContain('mediana do cargo');
  });

  it('a de dados mostra as três garantias, com "Dados sensíveis" nos dois tamanhos', () => {
    for (const compacta of TAMANHOS) {
      const { container, unmount } = render(<MiniTela chave="dados" compacta={compacta} />);
      const itens = [...container.querySelectorAll('li')].map((item) => item.textContent);
      expect(itens).toEqual([
        'Você confere o currículo antes de guardar',
        'Dados sensíveis só com seu consentimento',
        'Apague sua conta e tudo vai junto',
      ]);
      unmount();
    }
  });
});
