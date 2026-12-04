import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BotaoFiltros } from './BotaoFiltros';

describe('BotaoFiltros', () => {
  it('sem filtro ligado, só "Filtros" e sem bolinha; abre um diálogo', async () => {
    const aoAbrir = vi.fn();
    render(<BotaoFiltros ligados={0} aoAbrir={aoAbrir} />);
    const botao = screen.getByRole('button', { name: 'Filtros' });
    expect(botao.getAttribute('aria-haspopup')).toBe('dialog');
    expect(botao.textContent).toBe('');
    await userEvent.click(botao);
    expect(aoAbrir).toHaveBeenCalledOnce();
  });

  it('com filtros ligados, a contagem vai no nome e na bolinha (escondida do leitor de tela)', () => {
    const { rerender } = render(<BotaoFiltros ligados={1} aoAbrir={() => {}} />);
    expect(screen.getByRole('button', { name: 'Filtros, 1 ligado' })).toBeTruthy();
    rerender(<BotaoFiltros ligados={3} aoAbrir={() => {}} />);
    const bolinha = screen.getByText('3');
    expect(bolinha.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByRole('button', { name: 'Filtros, 3 ligados' })).toBeTruthy();
  });
});
