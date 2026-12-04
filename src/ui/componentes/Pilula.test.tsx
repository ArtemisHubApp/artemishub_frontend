import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { Pilula } from './Pilula';

function PilulaDeLigar() {
  const [ligada, setLigada] = useState(false);
  return (
    <Pilula ligada={ligada} aoClicar={() => setLigada(!ligada)}>
      Só afirmativas
    </Pilula>
  );
}

describe('Pilula', () => {
  it('botão de ligar: liga e desliga, com aria-pressed e a cor de cada estado', async () => {
    render(<PilulaDeLigar />);
    const pilula = screen.getByRole('button', { name: 'Só afirmativas' });
    expect(pilula.getAttribute('type')).toBe('button');
    expect(pilula.getAttribute('aria-pressed')).toBe('false');
    expect(pilula.className).toContain('bg-superficie');
    expect(pilula.className).toContain('border-borda-acao');
    await userEvent.click(pilula);
    expect(pilula.getAttribute('aria-pressed')).toBe('true');
    expect(pilula.className).toContain('bg-marca');
    expect(pilula.className).toContain('text-texto-sobre-acao');
    await userEvent.click(pilula);
    expect(pilula.getAttribute('aria-pressed')).toBe('false');
  });

  it('link de navegação: marca a página atual só quando ligada, sem aria-pressed', () => {
    render(
      <MemoryRouter>
        <Pilula para="/mercado" ligada>
          Salários
        </Pilula>
        <Pilula para="/mercado/vagas" ligada={false}>
          Vagas
        </Pilula>
      </MemoryRouter>,
    );
    const atual = screen.getByRole('link', { name: 'Salários' });
    const outra = screen.getByRole('link', { name: 'Vagas' });
    expect(atual.getAttribute('href')).toBe('/mercado');
    expect(atual.getAttribute('aria-current')).toBe('page');
    expect(atual.className).toContain('bg-marca');
    expect(outra.getAttribute('aria-current')).toBeNull();
    expect(outra.getAttribute('aria-pressed')).toBeNull();
    expect(outra.className).toContain('hover:bg-superficie-suave');
  });

  it('tem altura de 44 px para o toque', () => {
    render(
      <Pilula ligada={false} aoClicar={() => {}}>
        Remoto
      </Pilula>,
    );
    expect(screen.getByRole('button').className).toContain('min-h-11');
  });
});
