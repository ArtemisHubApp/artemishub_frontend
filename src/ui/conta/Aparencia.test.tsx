import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { portaDoTemaFalsa, renderComTema } from '../../testes/tema';
import { Aparencia } from './Aparencia';

const DICA = 'Automático segue o tema do seu celular ou computador.';

describe('Aparencia', () => {
  it('três opções na ordem, Automático marcado sem nada guardado, e a dica lida com o grupo', async () => {
    const { container } = renderComTema(<Aparencia />);
    expect(screen.getByRole('heading', { level: 2, name: 'Aparência' })).toBeTruthy();
    const grupo = screen.getByRole('group', { name: 'Aparência' });
    const radios = within(grupo).getAllByRole('radio');
    expect(radios.map((radio) => radio.parentElement?.textContent)).toEqual(['Automático', 'Claro', 'Escuro']);
    expect(within(grupo).getByRole('radio', { name: 'Automático' })).toHaveProperty('checked', true);
    const dica = document.getElementById(grupo.getAttribute('aria-describedby') ?? '');
    expect(dica?.textContent).toBe(DICA);
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('marcar Escuro grava a escolha na hora, sem botão de salvar', async () => {
    const porta = portaDoTemaFalsa('claro');
    renderComTema(<Aparencia />, { porta });
    expect(screen.getByRole('radio', { name: 'Claro' })).toHaveProperty('checked', true);
    await userEvent.click(screen.getByRole('radio', { name: 'Escuro' }));
    expect(porta.gravar).toHaveBeenCalledWith('escuro');
    expect(screen.getByRole('radio', { name: 'Escuro' })).toHaveProperty('checked', true);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
