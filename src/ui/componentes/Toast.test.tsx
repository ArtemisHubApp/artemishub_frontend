import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { Toast } from './Toast';

afterEach(() => vi.useRealTimers());

describe('Toast', () => {
  it('mostra a mensagem como status e fecha no ✕', async () => {
    const aoFechar = vi.fn();
    render(<Toast mensagem="Publicação feita." aoFechar={aoFechar} />);
    expect(screen.getByRole('status').textContent).toContain('Publicação feita.');
    await userEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(aoFechar).toHaveBeenCalledTimes(1);
  });

  it('some sozinho depois de 8 segundos', () => {
    vi.useFakeTimers();
    const aoFechar = vi.fn();
    render(<Toast mensagem="Publicação feita." aoFechar={aoFechar} />);
    act(() => vi.advanceTimersByTime(7999));
    expect(aoFechar).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(aoFechar).toHaveBeenCalledTimes(1);
  });

  it('sem mensagem, mantém só a região viva e nenhum botão', async () => {
    const { container } = render(<Toast mensagem="" aoFechar={() => undefined} />);
    expect(screen.getByRole('status').textContent).toBe('');
    expect(screen.queryByRole('button')).toBeNull();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });
});
