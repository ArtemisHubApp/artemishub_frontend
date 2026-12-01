import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FalhaDeConexao } from './FalhaDeConexao';

describe('FalhaDeConexao', () => {
  it('anuncia o problema e oferece tentar de novo', async () => {
    const aoTentar = vi.fn();
    render(<FalhaDeConexao mensagem="Sem conexão." aoTentar={aoTentar} />);
    expect(screen.getByRole('alert').textContent).toBe('Sem conexão.');
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(aoTentar).toHaveBeenCalledOnce();
  });

  it('aceita outro rótulo e bloqueia o botão enquanto tenta', () => {
    render(<FalhaDeConexao mensagem="x" rotulo="Verificar de novo" carregando aoTentar={() => {}} />);
    const botao = screen.getByRole('button', { name: 'Verificar de novo' });
    expect(botao).toHaveProperty('disabled', true);
    expect(botao.getAttribute('aria-busy')).toBe('true');
  });
});
