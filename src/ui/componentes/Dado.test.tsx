import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { Dado } from './Dado';

describe('Dado', () => {
  it('mostra rótulo e valor como termo e definição, com a ação ao lado e quebra em texto comprido', async () => {
    const { container } = render(<Dado rotulo="Nome" valor="Ana" acao={<button type="button">Editar</button>} />);
    expect(container.querySelector('dt')?.textContent).toBe('Nome');
    expect(container.querySelector('dd')?.textContent).toBe('Ana');
    expect(container.querySelector('dl')?.className).toContain('wrap-anywhere');
    expect(screen.getByRole('button', { name: 'Editar' })).toBeTruthy();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });
});
