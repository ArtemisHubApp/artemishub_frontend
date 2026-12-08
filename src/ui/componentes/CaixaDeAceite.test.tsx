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

  it('o link é discreto: peso normal, sublinhado, cor do texto, em texto de 16 px', () => {
    renderizar(false);
    const link = screen.getByRole('link', { name: 'Aviso' });
    expect(link.className).toContain('underline');
    expect(link.className).toContain('font-normal');
    expect(link.className).toContain('text-texto');
    expect(link.className).not.toMatch(/font-bold|text-acao/);
    expect(link.parentElement?.className).toContain('text-base');
  });
});
