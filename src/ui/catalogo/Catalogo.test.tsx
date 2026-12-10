import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import estilo from '../estilo.css?raw';
import { Catalogo } from './Catalogo';
import { renderComTema as render } from '../../testes/tema';

const arquivosDeComponentes = Object.keys(
  import.meta.glob(['../componentes/*.tsx', '!../componentes/*.test.tsx']),
);
const tokens = [...estilo.matchAll(/^\s*(--(?:color|font|radius|shadow|spacing)-[a-z-]+):/gm)].map(
  ([, token = '']) => token,
);

function renderizar() {
  return render(<MemoryRouter><Catalogo /></MemoryRouter>);
}

describe('Catalogo', () => {
  it('o catálogo mostra todo componente de src/ui/componentes', () => {
    renderizar();
    expect(arquivosDeComponentes.length).toBeGreaterThan(0);
    for (const arquivo of arquivosDeComponentes) {
      const nome = arquivo.replace('../componentes/', '').replace('.tsx', '');
      expect(screen.getByRole('heading', { level: 2, name: nome })).toBeTruthy();
    }
  });

  it('o catálogo mostra todo token de estilo.css', () => {
    renderizar();
    expect(tokens.length).toBeGreaterThan(20);
    for (const token of tokens) {
      expect(screen.getAllByText(token, { selector: 'code' }).length).toBeGreaterThan(0);
    }
  });

  it('tem um h1 só e navegações com nomes diferentes', () => {
    renderizar();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    const nomes = screen.getAllByRole('navigation').map((navegacao) => navegacao.getAttribute('aria-label'));
    expect(new Set(nomes).size).toBe(nomes.length);
  });
});
