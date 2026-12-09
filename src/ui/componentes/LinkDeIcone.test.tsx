import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { LinkDeIcone } from './LinkDeIcone';

describe('LinkDeIcone', () => {
  it('é um link com nome pelo rótulo, só o ícone, 48 px, sem borda e com hover em fundo-alternativo', () => {
    render(
      <MemoryRouter>
        <LinkDeIcone rotulo="Voltar" icone="voltar" para="/entrar" />
      </MemoryRouter>,
    );
    const link = screen.getByRole('link', { name: 'Voltar' });
    expect(link.getAttribute('href')).toBe('/entrar');
    expect(link.textContent).toBe('');
    expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(link.className).toContain('size-12');
    expect(link.className).toContain('hover:bg-fundo-alternativo');
    expect(link.className).not.toMatch(/\bborder\b|\bbg-(?!fundo-alternativo)/);
  });
});
