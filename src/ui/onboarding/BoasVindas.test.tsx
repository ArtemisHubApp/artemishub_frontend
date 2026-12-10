import { describe, expect, it, vi } from 'vitest';
import { renderComTema as render } from '../../testes/tema';
import { BoasVindas } from './BoasVindas';

const fonte = (container: HTMLElement) => container.querySelector('img')?.getAttribute('src');

describe('BoasVindas', () => {
  const props = { nome: 'Ana', aoComecar: vi.fn(), aoDeixarParaDepois: vi.fn() };

  it('no claro, mostra o emblema ameixa', () => {
    const { container } = render(<BoasVindas {...props} />);
    expect(fonte(container)).toBe(`${import.meta.env.BASE_URL}marca/emblema-grande.png`);
  });

  it('no escuro, mostra o emblema claro, com flecha e estrela vermelhas', () => {
    const { container } = render(<BoasVindas {...props} />, { tema: 'escuro' });
    expect(fonte(container)).toBe(`${import.meta.env.BASE_URL}marca/emblema-grande-escuro.png`);
  });
});
