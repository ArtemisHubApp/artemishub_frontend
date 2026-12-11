import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BotaoSalvar } from './BotaoSalvar';

describe('BotaoSalvar', () => {
  it('sem salvar: "Salvar", aria-pressed falso e o nome do item no rótulo', async () => {
    const aoClicar = vi.fn();
    render(<BotaoSalvar salvo={false} nome="a vaga Analista de dados" aoClicar={aoClicar} />);
    const botao = screen.getByRole('button', { name: 'Salvar a vaga Analista de dados' });
    expect(botao.textContent).toBe('Salvar');
    expect(botao.getAttribute('aria-pressed')).toBe('false');
    await userEvent.click(botao);
    expect(aoClicar).toHaveBeenCalledOnce();
  });

  it('salvo: "Salva", aria-pressed verdadeiro e o rótulo para tirar das salvas', () => {
    render(<BotaoSalvar salvo nome="a vaga Analista de dados" aoClicar={() => {}} />);
    const botao = screen.getByRole('button', { name: 'Tirar das salvas a vaga Analista de dados' });
    expect(botao.textContent).toBe('Salva');
    expect(botao.getAttribute('aria-pressed')).toBe('true');
    expect(botao.querySelector('svg')?.getAttribute('fill')).toBe('currentColor');
  });

  it('é um botão de 44 px que não envia formulário', () => {
    render(<BotaoSalvar salvo={false} nome="o curso" aoClicar={() => {}} />);
    const botao = screen.getByRole('button');
    expect(botao.getAttribute('type')).toBe('button');
    expect(botao.className).toContain('min-h-11');
  });

  it('com rotuloSoNaTelaLarga, o texto some no celular e o nome acessível fica', () => {
    render(<BotaoSalvar salvo={false} nome="a publicação de Ana" aoClicar={() => {}} rotuloSoNaTelaLarga />);
    const botao = screen.getByRole('button', { name: 'Salvar a publicação de Ana' });
    expect(botao.querySelector('span')?.className).toBe('hidden sm:inline');
  });

  it('sem rotuloSoNaTelaLarga, o texto aparece em qualquer tela', () => {
    render(<BotaoSalvar salvo={false} nome="o curso" aoClicar={() => {}} />);
    expect(screen.getByRole('button').querySelector('span')?.className).toBe('');
  });
});
