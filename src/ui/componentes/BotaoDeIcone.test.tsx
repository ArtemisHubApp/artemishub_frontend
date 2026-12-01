import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BotaoDeIcone } from './BotaoDeIcone';

describe('BotaoDeIcone', () => {
  it('tem nome acessível, 44 px, ícone decorativo e não envia formulário', async () => {
    const aoEnviar = vi.fn();
    const aoClicar = vi.fn();
    render(
      <form onSubmit={aoEnviar}>
        <BotaoDeIcone rotulo="Editar nome" icone="lapis" onClick={aoClicar} />
      </form>,
    );
    const botao = screen.getByRole('button', { name: 'Editar nome' });
    expect(botao.className).toContain('size-11');
    expect(botao.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    await userEvent.click(botao);
    expect(aoClicar).toHaveBeenCalledOnce();
    expect(aoEnviar).not.toHaveBeenCalled();
  });
});

describe('BotaoDeIcone: enviar', () => {
  it('só a variante enviar envia o formulário; carregando, fica desabilitado', () => {
    const { rerender } = render(<BotaoDeIcone rotulo="Enviar" icone="aviao" variante="enviar" />);
    const botao = screen.getByRole<HTMLButtonElement>('button', { name: 'Enviar' });
    expect(botao.type).toBe('submit');
    rerender(<BotaoDeIcone rotulo="Enviar" icone="aviao" variante="enviar" carregando />);
    expect(botao.disabled).toBe(true);
    expect(botao.getAttribute('aria-busy')).toBe('true');
  });
});
