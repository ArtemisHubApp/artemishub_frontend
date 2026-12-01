import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CampoDePergunta } from './CampoDePergunta';

function renderizar(props: Partial<Parameters<typeof CampoDePergunta>[0]> = {}) {
  const aoEnviar = vi.fn();
  render(<CampoDePergunta valor="Oi" aoMudar={() => {}} aoEnviar={aoEnviar} {...props} />);
  const campo = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Mensagem para a Artemis' });
  return { aoEnviar, campo, botao: screen.getByRole<HTMLButtonElement>('button', { name: 'Enviar mensagem' }) };
}

describe('CampoDePergunta', () => {
  it('Enter envia; Shift+Enter não; o contador e a privacidade descrevem o campo', () => {
    const { aoEnviar, campo } = renderizar();
    const descricao = () => (campo.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent);
    fireEvent.keyDown(campo, { key: 'Enter', shiftKey: true });
    expect(aoEnviar).not.toHaveBeenCalled();
    fireEvent.keyDown(campo, { key: 'Enter' });
    expect(aoEnviar).toHaveBeenCalledOnce();
    expect(descricao()).toEqual(['2/1000 caracteres', expect.stringContaining('Cuide da sua privacidade')]);
    expect(screen.getByText('Mensagem para a Artemis').className).not.toContain('sr-only');
  });

  it.each([
    ['vazio', { valor: '   ' }],
    ['longo', { valor: 'a'.repeat(1001) }],
    ['bloqueado', { bloqueado: true }],
    ['esperando', { esperando: true }],
  ])('%s: não envia', (_, props) => {
    const { aoEnviar, campo, botao } = renderizar(props);
    fireEvent.keyDown(campo, { key: 'Enter' });
    fireEvent.click(botao);
    expect(botao.disabled).toBe(true);
    expect(aoEnviar).not.toHaveBeenCalled();
  });

  it('esperando, o campo fica vazio, só de leitura, e o botão carregando', () => {
    const { campo, botao } = renderizar({ esperando: true });
    expect(campo.value).toBe('');
    expect(screen.getByText('0/1000')).toBeTruthy();
    expect(campo.readOnly).toBe(true);
    expect(botao.getAttribute('aria-busy')).toBe('true');
  });

  it('com um aviso depois da espera, a caixa em foco volta à vista (o aviso a empurra para baixo)', () => {
    const rolar = vi.fn();
    HTMLElement.prototype.scrollIntoView = rolar;
    const props = { valor: 'Oi', aoMudar: () => {}, aoEnviar: () => {} };
    const { rerender } = render(<CampoDePergunta {...props} esperando />);
    screen.getByRole('textbox').focus();
    rerender(<CampoDePergunta {...props} esperando aviso={<p>falhou</p>} />);
    expect(rolar).not.toHaveBeenCalled();
    rerender(<CampoDePergunta {...props} aviso={<p>falhou</p>} />);
    expect(rolar).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' });
    delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
  });
});
