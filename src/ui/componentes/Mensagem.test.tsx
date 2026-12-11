import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Mensagem } from './Mensagem';

describe('Mensagem', () => {
  it.each(['usuaria', 'artemis'] as const)('o balão de %s leva a borda das peças (só aparece no escuro)', (autora) => {
    render(<Mensagem autora={autora} texto="oi" />);
    expect(screen.getByText('oi').closest('.rounded-campo')?.className).toContain('ring-1 ring-inset ring-borda-peca');
  });

  it('o texto da usuária aparece como foi digitado, com as quebras de linha', () => {
    const digitado = '<b>um</b>\n**dois** [x](https://example.com)\n- três';
    const { container } = render(<Mensagem autora="usuaria" texto={digitado} />);
    expect(screen.getByText('Você')).toBeTruthy();
    expect(container.querySelector('p')?.textContent).toBe(digitado);
    expect(container.querySelector('p')?.className).toContain('whitespace-pre-wrap');
    expect(container.querySelector('b, strong, ul')).toBeNull();
  });

  it('a resposta da Artemis mostra o Markdown formatado', () => {
    const { container } = render(<Mensagem autora="artemis" texto={'**Fontes**\n- RAIS'} />);
    expect(screen.getByText('Artemis')).toBeTruthy();
    expect(container.querySelector('strong')?.textContent).toBe('Fontes');
    expect(screen.getByRole('listitem').textContent).toBe('RAIS');
  });

  it('endereço https é um link que abre em outra aba; os outros não são', () => {
    render(<Mensagem autora="usuaria" texto="https://example.com e javascript:alert(1)" />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('https://example.com');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });
});
