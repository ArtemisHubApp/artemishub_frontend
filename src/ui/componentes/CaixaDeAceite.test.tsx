import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { CaixaDeAceite } from './CaixaDeAceite';

function renderizar(marcada: boolean, aoMudar = vi.fn()) {
  render(
    <MemoryRouter>
      <CaixaDeAceite texto="Li e concordo com o" documento="Aviso" para="/privacidade" marcada={marcada} aoMudar={aoMudar} />
    </MemoryRouter>,
  );
  return aoMudar;
}

describe('CaixaDeAceite', () => {
  it('o nome junta o texto e o documento, e clicar no texto marca', async () => {
    const aoMudar = renderizar(false);
    const caixa = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Li e concordo com o Aviso' });
    expect(caixa.checked).toBe(false);
    await userEvent.click(screen.getByText('Li e concordo com o'));
    expect(aoMudar).toHaveBeenCalledWith(true);
  });

  it('clicar no link não marca a caixa', async () => {
    const aoMudar = renderizar(false);
    await userEvent.click(screen.getByRole('link', { name: 'Aviso' }));
    expect(aoMudar).not.toHaveBeenCalled();
  });
});
