import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TituloDeSecao } from './TituloDeSecao';

describe('TituloDeSecao', () => {
  it('por padrão é o h1 da tela e pode receber foco ao trocar de tela', () => {
    render(<TituloDeSecao sobretitulo="Mentoria com IA" titulo="Oráculo" descricao="Texto." />);
    const titulo = screen.getByRole('heading', { level: 1, name: 'Oráculo' });
    expect(titulo.getAttribute('tabindex')).toBe('-1');
    expect(screen.getByText('Mentoria com IA')).toBeTruthy();
    expect(screen.getByText('Texto.')).toBeTruthy();
  });

  it('em outro nível não é alvo de foco', () => {
    render(<TituloDeSecao titulo="Suas conversas" nivel={2} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Suas conversas' }).getAttribute('tabindex')).toBeNull();
  });
});
