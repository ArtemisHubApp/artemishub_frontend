import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Cartao } from './Cartao';

describe('Cartao', () => {
  it('é um bloco sem região própria, para não criar landmark sem título', () => {
    const { container } = render(<Cartao>conteúdo</Cartao>);
    expect(screen.queryByRole('region')).toBeNull();
    expect(container.querySelector('section')).toBeNull();
    expect(screen.getByText('conteúdo')).toBeTruthy();
  });

  it('muda o fundo pela variante', () => {
    const { container } = render(<Cartao variante="suave">x</Cartao>);
    expect(container.firstElementChild?.className).toContain('bg-superficie-suave');
  });
});
