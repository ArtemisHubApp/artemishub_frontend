import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { EstruturaComPainel } from './EstruturaComPainel';
import { renderComTema as render } from '../../testes/tema';

function montar() {
  return render(
    <EstruturaComPainel painel={<p>Conteúdo do painel</p>}>
      <h1>Principal</h1>
    </EstruturaComPainel>,
  );
}

describe('EstruturaComPainel', () => {
  it('o principal é o main#conteudo, focável por programa, com a marca', () => {
    montar();
    const principal = screen.getByRole('main');
    expect(principal.id).toBe('conteudo');
    expect(principal.getAttribute('tabindex')).toBe('-1');
    expect(principal.querySelector('img[alt="Artemis Hub"]')).not.toBeNull();
    expect(principal.contains(screen.getByRole('heading', { name: 'Principal' }))).toBe(true);
  });

  it('o painel é um aside depois do principal na ordem do DOM, de fundo marca e cantos de 32 px', () => {
    montar();
    const principal = screen.getByRole('main');
    const painel = screen.getByRole('complementary');
    expect(painel.className).toContain('bg-marca-escura');
    expect(painel.className).toContain('rounded-[2rem]');
    expect(painel.textContent).toBe('Conteúdo do painel');
    expect(principal.compareDocumentPosition(painel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(principal.contains(painel)).toBe(false);
  });

  it('o rodapé fica no pé do principal, depois do conteúdo', () => {
    render(
      <EstruturaComPainel painel={<p>Painel</p>} rodape={<p>Rodapé</p>}>
        <h1>Principal</h1>
      </EstruturaComPainel>,
    );
    const principal = screen.getByRole('main');
    expect(principal.lastElementChild?.textContent).toBe('Rodapé');
    expect(principal.firstElementChild?.querySelector('img[alt="Artemis Hub"]')).not.toBeNull();
  });

  it('o axe passa', async () => {
    const { container } = montar();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });
});
