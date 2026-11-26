import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { LinkDeTexto } from './LinkDeTexto';

describe('LinkDeTexto', () => {
  it('é um link sublinhado com alvo de toque de 44 px', () => {
    render(<MemoryRouter><LinkDeTexto para="/entrar">Entrar</LinkDeTexto></MemoryRouter>);
    const link = screen.getByRole('link', { name: 'Entrar' });
    expect(link.getAttribute('href')).toBe('/entrar');
    expect(link.className).toContain('min-h-11');
    expect(link.className).toContain('underline');
  });
});
