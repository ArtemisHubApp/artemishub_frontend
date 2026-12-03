import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { BarraDaFlecha } from './BarraDaFlecha';

describe('BarraDaFlecha', () => {
  it('o texto é lido e a barra é decorativa', async () => {
    const { container } = render(<BarraDaFlecha atual={2} total={6} acertou={false} />);
    expect(screen.getByText('Pergunta 2 de 6')).toBeTruthy();
    expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy();
    expect(container.querySelector('[data-acertou]')?.getAttribute('data-acertou')).toBe('nao');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('acertou: o alvo enche e o anel aparece', () => {
    const { container } = render(<BarraDaFlecha atual={6} total={6} acertou />);
    expect(container.querySelector('[data-acertou]')?.getAttribute('data-acertou')).toBe('sim');
    expect(
      container.querySelector('.animate-\\[anel_var\\(--duracao-flecha\\)_var\\(--ease-saida\\)_2\\]'),
    ).toBeTruthy();
  });

  it('depois da sexta, diz que é extra', () => {
    render(<BarraDaFlecha atual={7} total={6} acertou={false} />);
    expect(screen.getByText('Extra, opcional')).toBeTruthy();
  });
});
