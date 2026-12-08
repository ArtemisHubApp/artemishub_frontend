import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AtalhoDaConta } from './AtalhoDaConta';

function renderizar(formato: 'lateral' | 'topo', caminho = '/alvos') {
  render(<MemoryRouter initialEntries={[caminho]}><AtalhoDaConta iniciais="AC" formato={formato} /></MemoryRouter>);
  return screen.getByRole('link', { name: 'Minha conta' });
}

describe('AtalhoDaConta', () => {
  it.each(['lateral', 'topo'] as const)('no formato %s leva a /conta, com alvo de 44 px e as iniciais decorativas', (formato) => {
    const link = renderizar(formato);
    expect(link.getAttribute('href')).toBe('/conta');
    expect(link.className).toMatch(formato === 'topo' ? /size-11/ : /min-h-12/);
    expect(screen.getByText('AC').getAttribute('aria-hidden')).toBe('true');
    expect(link.getAttribute('aria-current')).toBeNull();
  });

  it('só o lateral escreve "Minha conta" ao lado', () => {
    expect(renderizar('lateral').textContent).toBe('ACMinha conta');
  });

  it('o lateral tem o nome pelo texto visível (WCAG 2.5.3), sem aria-label', () => {
    expect(renderizar('lateral').getAttribute('aria-label')).toBeNull();
  });

  it('o topo, sem texto visível, usa aria-label', () => {
    expect(renderizar('topo').getAttribute('aria-label')).toBe('Minha conta');
  });

  it.each(['lateral', 'topo'] as const)('em /conta o formato %s fica ativo', (formato) => {
    expect(renderizar(formato, '/conta').getAttribute('aria-current')).toBe('page');
  });
});
