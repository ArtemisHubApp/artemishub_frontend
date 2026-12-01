import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PainelLateral } from './PainelLateral';

function renderizar() {
  const aoFechar = vi.fn();
  const abridor = document.body.appendChild(document.createElement('button'));
  abridor.focus();
  const tela = render(
    <PainelLateral titulo="Suas conversas" rotuloDeFechar="Fechar suas conversas" aoFechar={aoFechar}>
      <p>conteúdo</p>
    </PainelLateral>,
  );
  return { ...tela, aoFechar, abridor };
}

describe('PainelLateral', () => {
  it('é um diálogo com nome, com o foco no fechar; Esc e o botão pedem para fechar', () => {
    const { aoFechar, abridor, unmount } = renderizar();
    expect(screen.getByRole('dialog', { name: 'Suas conversas' })).toBeTruthy();
    const fechar = screen.getByRole('button', { name: 'Fechar suas conversas' });
    expect(document.activeElement).toBe(fechar);
    fireEvent.keyDown(fechar, { key: 'Escape' });
    fireEvent.click(fechar);
    expect(aoFechar).toHaveBeenCalledTimes(2);
    unmount();
    expect(document.activeElement).toBe(abridor);
    abridor.remove();
  });

  it('o toque no fundo fecha; no conteúdo, não', () => {
    const { aoFechar, abridor } = renderizar();
    fireEvent.click(screen.getByText('conteúdo'));
    expect(aoFechar).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('dialog'));
    expect(aoFechar).toHaveBeenCalledOnce();
    abridor.remove();
  });
});
