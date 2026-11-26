import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { Catalogo } from './Catalogo';

const arquivosDeComponentes = Object.keys(
  import.meta.glob(['../componentes/*.tsx', '!../componentes/*.test.tsx']),
);

describe('Catalogo', () => {
  it('o catálogo mostra todo componente de src/ui/componentes', () => {
    render(<MemoryRouter><Catalogo /></MemoryRouter>);
    expect(arquivosDeComponentes.length).toBeGreaterThan(0);
    for (const arquivo of arquivosDeComponentes) {
      const nome = arquivo.replace('../componentes/', '').replace('.tsx', '');
      expect(screen.getByRole('heading', { level: 2, name: nome })).toBeTruthy();
    }
  });
});
