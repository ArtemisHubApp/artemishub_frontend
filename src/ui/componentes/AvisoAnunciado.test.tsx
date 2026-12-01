import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AvisoAnunciado } from './AvisoAnunciado';

describe('AvisoAnunciado', () => {
  it('a região viva entra vazia e o texto chega depois, para o leitor de tela anunciar', async () => {
    render(<AvisoAnunciado texto="Conta criada." />);
    const regiao = screen.getByRole('status');
    expect(regiao.textContent).toBe('');
    expect(await screen.findByText('Conta criada.')).toBe(regiao);
  });

  it('sem texto, a região fica presente e fora do fluxo', () => {
    render(<AvisoAnunciado />);
    expect(screen.getByRole('status').className).toContain('empty:sr-only');
  });
});
