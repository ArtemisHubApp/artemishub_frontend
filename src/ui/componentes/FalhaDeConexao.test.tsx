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
});
