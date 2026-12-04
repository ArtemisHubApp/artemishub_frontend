import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { Seletor } from './Seletor';

const OPCOES = [
  { codigo: 'SP', rotulo: 'São Paulo' },
  { codigo: 'RJ', rotulo: 'Rio de Janeiro' },
];

describe('Seletor', () => {
  it('liga o rótulo e a dica ao seletor e devolve a escolha', async () => {
    const aoMudar = vi.fn();
    render(<Seletor rotulo="Estado" dica="Só o estado." opcoes={OPCOES} vazio="Escolha o estado" value="" onChange={(e) => aoMudar(e.target.value)} />);
    const seletor = screen.getByRole('combobox', { name: 'Estado' });
    expect(seletor.getAttribute('aria-describedby')).toBeTruthy();
    expect(screen.getByText('Só o estado.')).toBeTruthy();
    await userEvent.selectOptions(seletor, 'RJ');
    expect(aoMudar).toHaveBeenCalledWith('RJ');
  });

  it('sem `vazio`, só tem as opções; com erro, anuncia e marca inválido', async () => {
    const { container } = render(<Seletor rotulo="Estado" erro="Escolha um estado." opcoes={OPCOES} defaultValue="SP" />);
    expect(screen.getAllByRole('option')).toHaveLength(2);
    expect(screen.getByRole('alert').textContent).toBe('Escolha um estado.');
    expect(screen.getByRole('combobox').getAttribute('aria-invalid')).toBe('true');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });
});
