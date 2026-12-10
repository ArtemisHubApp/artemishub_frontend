import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { EstruturaComBarra } from './EstruturaComBarra';
import { renderComTema as render } from '../../testes/tema';

function montar() {
  return render(
    <EstruturaComBarra voltar={<button type="button">Voltar</button>} rodape={<p>Rodapé</p>}>
      <h1>Principal</h1>
    </EstruturaComBarra>,
  );
}

describe('EstruturaComBarra', () => {
  it('o main#conteudo tem a barra (voltar primeiro, marca no centro), o principal e o rodapé no pé', async () => {
    const { container } = montar();
    const principal = screen.getByRole('main');
    expect(principal.id).toBe('conteudo');
    expect(principal.getAttribute('tabindex')).toBe('-1');
    const barra = principal.firstElementChild as HTMLElement;
    expect(barra.firstElementChild).toBe(screen.getByRole('button', { name: 'Voltar' }));
    expect(barra.querySelector('img[alt="Artemis Hub"]')?.getAttribute('width')).toBe('113');
    expect(principal.lastElementChild?.textContent).toBe('Rodapé');
    expect(screen.getByRole('heading', { name: 'Principal' }).parentElement?.className).toContain('flex-1');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });
});
