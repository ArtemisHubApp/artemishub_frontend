import { screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import estilo from '../estilo.css?raw';
import { Catalogo } from './Catalogo';
import { RotasDoCatalogo } from './RotasDoCatalogo';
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

  it('cada componente aparece nos dois temas; a cópia escura é só para ver', () => {
    renderizar();
    for (const secao of screen.getAllByRole('region').filter((r) => r.getAttribute('aria-labelledby')?.startsWith('exemplo-'))) {
      expect(secao.querySelector('[data-tema="claro"]'), secao.id).toBeTruthy();
      const escura = secao.querySelector('[data-tema="escuro"]');
      expect(escura?.hasAttribute('inert')).toBe(true);
      expect(escura?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('as molduras em iframe aparecem nos dois temas', () => {
    renderizar();
    const fontes = [...document.querySelectorAll('iframe')].map((iframe) => iframe.getAttribute('src'));
    expect(fontes).toContain('/catalogo/estrutura');
    expect(fontes).toContain('/catalogo/estrutura?tema=escuro');
    expect(fontes).toContain('/catalogo/estrutura-publica?tema=escuro');
  });

  it.each(['estrutura', 'estrutura-publica'])('a moldura /catalogo/%s?tema=escuro fica no escuro, com a marca do escuro', (caminho) => {
    const { container } = render(
      <MemoryRouter initialEntries={[`/${caminho}?tema=escuro`]}>
        <Routes>
          <Route path="/*" element={<RotasDoCatalogo />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(container.querySelector('[data-tema="escuro"]')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Artemis Hub' }).getAttribute('src')).toMatch(/nome-escuro\.png$/);
  });
});
