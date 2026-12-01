import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Campo } from './Campo';

describe('Campo', () => {
  it('tem rótulo e liga a dica ao campo', () => {
    render(<Campo rotulo="E-mail" dica="Use o e-mail do cadastro." type="email" />);
    const campo = screen.getByRole('textbox', { name: 'E-mail' });
    expect(campo.getAttribute('aria-invalid')).toBeNull();
    const dica = document.getElementById(campo.getAttribute('aria-describedby') ?? '');
    expect(dica?.textContent).toBe('Use o e-mail do cadastro.');
  });

  it('com erro fica inválido e descreve o erro', () => {
    render(<Campo rotulo="E-mail" erro="Informe um e-mail válido." />);
    const campo = screen.getByRole('textbox', { name: 'E-mail' });
    expect(campo.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('textbox', { description: 'Informe um e-mail válido.' })).toBe(campo);
    expect(screen.getByRole('alert').textContent).toBe('Informe um e-mail válido.');
  });
});
