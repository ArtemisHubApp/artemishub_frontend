import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Mensagem } from './Mensagem';

describe('Mensagem', () => {
  it('diz quem falou e mostra o texto como veio, com as quebras de linha', () => {
    const { container } = render(<Mensagem autora="artemis" texto={'<b>um</b>\ndois'} />);
    expect(screen.getByText('Artemis')).toBeTruthy();
    expect(container.querySelector('p')?.textContent).toBe('<b>um</b>\ndois');
    expect(container.querySelector('p')?.className).toContain('whitespace-pre-wrap');
    expect(container.querySelector('b')).toBeNull();
  });

  it('endereço https é um link que abre em outra aba; os outros não são', () => {
    render(<Mensagem autora="usuaria" texto="https://example.com e javascript:alert(1)" />);
    expect(screen.getByText('Você')).toBeTruthy();
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('https://example.com');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });
});
