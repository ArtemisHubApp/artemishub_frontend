import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { Botao, BotaoLink } from './Botao';

describe('Botao', () => {
  it('carregando fica ocupado e não aceita clique', async () => {
    const aoClicar = vi.fn();
    render(<Botao carregando onClick={aoClicar}>Entrar</Botao>);
    const botao = screen.getByRole('button', { name: 'Entrar' });
    expect(botao.getAttribute('aria-busy')).toBe('true');
    await userEvent.click(botao);
    expect(aoClicar).not.toHaveBeenCalled();
  });

  it('é do tipo button por padrão, para não enviar formulário sem querer', () => {
    render(<Botao>Cancelar</Botao>);
    expect(screen.getByRole('button').getAttribute('type')).toBe('button');
  });

  it('BotaoLink navega com a aparência de botão', () => {
    render(<MemoryRouter><BotaoLink para="/oraculo">Ir</BotaoLink></MemoryRouter>);
    expect(screen.getByRole('link', { name: 'Ir' }).getAttribute('href')).toBe('/oraculo');
  });

  it.each([
    ['contorno', 'bg-botao-contorno', 'hover:bg-botao-contorno-hover'],
    ['suave', 'bg-botao-suave', 'hover:bg-botao-suave-hover'],
  ] as const)('%s usa o fundo e a borda próprios dos botões (#84)', (variante, fundo, hover) => {
    render(<Botao variante={variante}>Nova conversa</Botao>);
    const classes = screen.getByRole('button').className;
    expect(classes).toContain(fundo);
    expect(classes).toContain(hover);
    expect(classes).toContain('border-borda-botao');
  });
});
