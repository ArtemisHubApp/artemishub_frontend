import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { portaDoTemaFalsa, renderComTema } from '../../testes/tema';
import { BotaoDoTema } from './BotaoDoTema';

describe('BotaoDoTema', () => {
  it('no claro, a lua ativa o modo escuro', async () => {
    const porta = portaDoTemaFalsa('claro');
    renderComTema(<BotaoDoTema />, { porta });
    const botao = screen.getByRole('button', { name: 'Ativar modo escuro' });
    expect(botao.className).toContain('size-11');
    expect(botao.className).toContain('border');
    expect(botao.querySelector('svg')).toBeTruthy();
    await userEvent.click(botao);
    expect(porta.gravar).toHaveBeenCalledWith('escuro');
    expect(screen.getByRole('button', { name: 'Ativar modo claro' })).toBeTruthy();
  });

  it('no escuro, o sol ativa o modo claro', async () => {
    const porta = portaDoTemaFalsa('escuro');
    renderComTema(<BotaoDoTema />, { porta });
    await userEvent.click(screen.getByRole('button', { name: 'Ativar modo claro' }));
    expect(porta.gravar).toHaveBeenCalledWith('claro');
  });

  it('a lua e o sol desenham traços diferentes', () => {
    const { unmount } = renderComTema(<BotaoDoTema />, { tema: 'claro' });
    const lua = screen.getByRole('button').innerHTML;
    unmount();
    renderComTema(<BotaoDoTema />, { tema: 'escuro' });
    expect(screen.getByRole('button').innerHTML).not.toBe(lua);
  });
});
