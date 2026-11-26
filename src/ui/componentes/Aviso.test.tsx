import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Aviso } from './Aviso';

describe('Aviso', () => {
  it('erro é anunciado como alerta', () => {
    render(<Aviso variante="erro">Algo deu errado.</Aviso>);
    expect(screen.getByRole('alert').textContent).toBe('Algo deu errado.');
  });

  it('informação é anunciada como status', () => {
    render(<Aviso variante="informacao">Pronto.</Aviso>);
    expect(screen.getByRole('status').textContent).toBe('Pronto.');
  });
});
