import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ABAS } from '../navegacao/abas';
import { NavegacaoInferior } from './NavegacaoInferior';

describe('NavegacaoInferior', () => {
  it('mostra os nomes curtos das cinco abas', () => {
    render(
      <MemoryRouter initialEntries={['/rede']}>
        <NavegacaoInferior abas={ABAS} />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole('link')).toHaveLength(5);
    expect(screen.getByRole('link', { name: 'Academia' }).getAttribute('href')).toBe('/academia');
    expect(screen.getByRole('link', { name: 'Oráculo' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Mercado' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Início' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Rede' }).getAttribute('aria-current')).toBe('page');
  });

  it('anuncia como em breve a aba ainda em construção', () => {
    const abas = ABAS.map((aba) => (aba.caminho === '/academia' ? { ...aba, emBreve: true } : aba));
    render(
      <MemoryRouter>
        <NavegacaoInferior abas={abas} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Academia, em breve' })).toBeTruthy();
  });

  it('aceita outro rótulo, para não repetir o da navegação principal', () => {
    render(
      <MemoryRouter>
        <NavegacaoInferior abas={ABAS} rotulo="Exemplo de navegação inferior" />
      </MemoryRouter>,
    );
    expect(screen.getByRole('navigation', { name: 'Exemplo de navegação inferior' })).toBeTruthy();
  });

  it('cada item tem a largura do nome, nunca menos que 44 px de toque', () => {
    render(
      <MemoryRouter>
        <NavegacaoInferior abas={ABAS} />
      </MemoryRouter>,
    );
    for (const item of screen.getAllByRole('listitem')) {
      expect(item.className).toContain('flex-auto');
      expect(item.className).toContain('min-w-[44px]');
    }
  });
});
