import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { AvisoDeNovaVersao } from './AvisoDeNovaVersao';

describe('AvisoDeNovaVersao', () => {
  it('anuncia a versão nova como informação e só atualiza quando ela pede', async () => {
    const aoAtualizar = vi.fn();
    render(<AvisoDeNovaVersao aoAtualizar={aoAtualizar} />);
    expect(await screen.findByText('Há uma versão nova do Artemis. Ao atualizar, a tela recarrega.')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('versão nova');
    expect(aoAtualizar).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
    expect(aoAtualizar).toHaveBeenCalledTimes(1);
  });

  it('fica numa região com nome, como todo conteúdo da página', () => {
    render(<AvisoDeNovaVersao aoAtualizar={() => {}} />);
    const regiao = screen.getByRole('region', { name: 'Atualização do app' });
    expect(regiao.contains(screen.getByRole('button', { name: 'Atualizar' }))).toBe(true);
  });

  it('não rouba o foco de onde ela está digitando', async () => {
    render(<input aria-label="Mensagem" autoFocus />);
    const campo = screen.getByRole('textbox');
    render(<AvisoDeNovaVersao aoAtualizar={() => {}} />);
    await screen.findByText(/versão nova/);
    expect(document.activeElement).toBe(campo);
  });

  it('axe sem violação', async () => {
    const { container } = render(<AvisoDeNovaVersao aoAtualizar={() => {}} />);
    await screen.findByText(/versão nova/);
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });
});
