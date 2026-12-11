import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Aviso } from './Aviso';

describe('Aviso', () => {
  it('erro é anunciado como alerta', () => {
    render(<Aviso variante="erro">Algo deu errado.</Aviso>);
    expect(screen.getByRole('alert').textContent).toBe('Algo deu errado.');
  });

  it('com ref pode receber o foco por programa', () => {
    const ref = createRef<HTMLParagraphElement>();
    render(<Aviso variante="erro" ref={ref}>x</Aviso>);
    ref.current?.focus();
    expect(document.activeElement).toBe(screen.getByRole('alert'));
  });

  it.each([
    ['erro', 'alert', 'text-erro'],
    ['informacao', 'status', 'text-marca'],
  ] as const)('%s é texto simples, sem caixa, para não se confundir com um botão', (variante, papel, cor) => {
    render(<Aviso variante={variante}>x</Aviso>);
    const classes = screen.getByRole(papel).className;
    expect(classes).not.toMatch(/(^| )(border|bg-|rounded|px-|shadow)/);
    expect(classes).toContain(cor);
  });

  it('informação é anunciada como status', () => {
    render(<Aviso variante="informacao">Pronto.</Aviso>);
    expect(screen.getByRole('status').textContent).toBe('Pronto.');
  });
});
