import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NovaVersao } from './NovaVersao';

describe('NovaVersao', () => {
  it('não mostra nada até haver versão nova, e o botão pede a atualização', async () => {
    let chegou = () => {};
    const parar = vi.fn();
    const porta = {
      aoHaverVersaoNova: (ouvinte: () => void) => {
        chegou = ouvinte;
        return parar;
      },
      atualizar: vi.fn(),
    };
    const { container, unmount } = render(<NovaVersao porta={porta} />);
    expect(container.innerHTML).toBe('');
    act(() => chegou());
    await userEvent.click(screen.getByRole('button', { name: 'Atualizar agora' }));
    expect(porta.atualizar).toHaveBeenCalledTimes(1);
    unmount();
    expect(parar).toHaveBeenCalled();
  });
});
