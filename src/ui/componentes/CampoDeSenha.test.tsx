import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { CampoDeSenha } from './CampoDeSenha';

function renderizar() {
  const aoEnviar = vi.fn((evento: { preventDefault: () => void }) => evento.preventDefault());
  const tela = render(
    <form onSubmit={aoEnviar}>
      <CampoDeSenha rotulo="Senha" autoComplete="new-password" />
      <button type="submit">Enviar</button>
    </form>,
  );
  const campo = screen.getByLabelText<HTMLInputElement>('Senha');
  const olho = screen.getByRole('button', { name: 'Mostrar senha' });
  return { ...tela, aoEnviar, campo, olho, usuaria: userEvent.setup() };
}

describe('CampoDeSenha', () => {
  it('começa oculta, com o autocomplete pedido e sem correção automática', async () => {
    const { campo, olho, container } = renderizar();
    expect(campo.type).toBe('password');
    expect(olho.getAttribute('aria-pressed')).toBe('false');
    expect(olho.getAttribute('type')).toBe('button');
    expect(campo.getAttribute('autocomplete')).toBe('new-password');
    expect(campo.getAttribute('autocapitalize')).toBe('none');
    expect(campo.getAttribute('spellcheck')).toBe('false');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('o olho mostra e oculta sem enviar, mantendo o texto, o foco e o cursor no campo', async () => {
    const { campo, olho, aoEnviar, usuaria } = renderizar();
    await usuaria.type(campo, 'senha-segura');
    campo.setSelectionRange(3, 3);
    await usuaria.click(olho);
    expect(campo.type).toBe('text');
    expect(olho.getAttribute('aria-pressed')).toBe('true');
    expect(campo.value).toBe('senha-segura');
    expect(document.activeElement).toBe(campo);
    expect(campo.selectionStart).toBe(3);
    await usuaria.click(olho);
    expect(campo.type).toBe('password');
    expect(aoEnviar).not.toHaveBeenCalled();
  });

  it('pelo teclado, o foco fica no botão', async () => {
    const { campo, olho, usuaria } = renderizar();
    await usuaria.click(campo);
    await usuaria.tab();
    expect(document.activeElement).toBe(olho);
    await usuaria.keyboard(' ');
    expect(campo.type).toBe('text');
    await usuaria.keyboard('{Enter}');
    expect(campo.type).toBe('password');
    expect(document.activeElement).toBe(olho);
  });

  it('volta a ocultar quando o formulário é enviado', async () => {
    const { campo, olho, aoEnviar, usuaria } = renderizar();
    await usuaria.click(olho);
    await usuaria.type(campo, 'senha-segura{Enter}');
    expect(aoEnviar).toHaveBeenCalledOnce();
    expect(campo.type).toBe('password');
    expect(olho.getAttribute('aria-pressed')).toBe('false');
  });

  it('o botão tem 44 px e o texto não passa por baixo dele', () => {
    const { campo, olho } = renderizar();
    expect(olho.className).toContain('size-11');
    expect(campo.className).toContain('pr-12');
  });
});
