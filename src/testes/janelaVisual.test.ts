import { describe, expect, it } from 'vitest';
import { simularJanelaVisual } from './janelaVisual';

describe('simularJanelaVisual', () => {
  it('ao remover, devolve a janela como estava', () => {
    const alturaAntes = window.innerHeight;
    const tinha = 'visualViewport' in window;
    const { remover } = simularJanelaVisual(390, alturaAntes + 100);
    expect(window.innerHeight).toBe(alturaAntes + 100);
    remover();
    expect(window.innerHeight).toBe(alturaAntes);
    expect('visualViewport' in window).toBe(tinha);
  });
});
