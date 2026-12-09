import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { EmBreve } from './EmBreve';

describe('EmBreve', () => {
  it('diz que a área está em construção e leva ao Oráculo', () => {
    render(
      <MemoryRouter>
        <EmBreve nome="Área de exemplo" />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Área de exemplo' })).toBeTruthy();
    expect(screen.getByText('Esta área ainda está em construção.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Conversar no Oráculo de Carreira' }).getAttribute('href')).toBe(
      '/oraculo',
    );
  });
});
