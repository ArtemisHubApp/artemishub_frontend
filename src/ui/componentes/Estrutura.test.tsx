import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { simularJanelaVisual } from '../../testes/janelaVisual';
import { definirLargura } from '../../testes/largura';
import { ABAS } from '../navegacao/abas';
import { Estrutura } from './Estrutura';
import { renderComTema as render } from '../../testes/tema';

function renderizar(caminho = '/oraculo') {
  return render(
    <MemoryRouter initialEntries={[caminho]}>
      <Routes>
        <Route path="*" element={<Estrutura abas={ABAS} iniciais="AC" titulo="Oráculo de Carreira"><h1>Página</h1></Estrutura>} />
      </Routes>
    </MemoryRouter>,
  );
}

function menus() {
  expect(screen.getAllByRole('navigation')).toHaveLength(1);
  return {
    lateral: screen.queryByRole('link', { name: 'Oráculo de Carreira' }),
    inferior: screen.queryByRole('link', { name: 'Oráculo' }),
  };
}

describe('Estrutura', () => {
  it('axe sem violação na Estrutura, no celular e no computador', async () => {
    const { container, rerender } = renderizar();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
    act(() => definirLargura(1440));
    rerender(<MemoryRouter initialEntries={['/rede']}><Estrutura abas={ABAS} iniciais="AC" titulo="Rede Artemis"><h1>Rede</h1></Estrutura></MemoryRouter>);
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('no computador, a página inteira não tem conteúdo fora de landmark', async () => {
    definirLargura(1440);
    document.documentElement.lang = 'pt-BR';
    document.title = 'Teste';
    renderizar();
    expect(await violacoesDeAcessibilidade(document.documentElement)).toEqual([]);
  });

  it.each([320, 375, 768, 1023])('navegação inferior com %i px, sem menu lateral', (largura) => {
    definirLargura(largura);
    renderizar();
    expect(menus().inferior).not.toBeNull();
    expect(menus().lateral).toBeNull();
  });

  it.each([1024, 1440])('menu lateral com %i px, sem navegação inferior', (largura) => {
    definirLargura(largura);
    renderizar();
    expect(menus().lateral).not.toBeNull();
    expect(menus().inferior).toBeNull();
  });

  it('a logo leva ao início, no menu do computador e no topo do celular', async () => {
    definirLargura(1440);
    const { unmount } = renderizar('/oraculo');
    const nome = 'Artemis Hub, ir para o início';
    expect(within(screen.getByRole('navigation')).getByRole('link', { name: nome }).getAttribute('href')).toBe('/alvos');
    unmount();
    definirLargura(375);
    renderizar('/oraculo');
    expect(within(screen.getByRole('banner')).getByRole('link', { name: nome }).getAttribute('href')).toBe('/alvos');
  });

  it('troca de menu ao redimensionar, nunca mostrando os dois', () => {
    renderizar();
    act(() => definirLargura(1024));
    expect(menus().lateral).not.toBeNull();
    expect(menus().inferior).toBeNull();
    act(() => definirLargura(1023));
    expect(menus().inferior).not.toBeNull();
    expect(menus().lateral).toBeNull();
  });

  it('tem link para pular ao conteúdo, cabeçalho, navegação e conteúdo principal', () => {
    definirLargura(1440);
    renderizar();
    expect(screen.getByRole('link', { name: 'Pular para o conteúdo' })).toHaveProperty('hash', '#conteudo');
    expect(screen.getByRole('main').id).toBe('conteudo');
    expect(within(screen.getByRole('banner')).getByText('Oráculo de Carreira')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeTruthy();
  });

  it.each([375, 1440])('com %i px, cabeçalho e conteúdo respeitam a área segura dos lados', (largura) => {
    definirLargura(largura);
    renderizar();
    expect(screen.getByRole('banner').className).toContain('px-seguro');
    expect(screen.getByRole('main').className).toContain('px-seguro');
  });

  it('no celular o conteúdo reserva o espaço da navegação inferior pelo token', () => {
    renderizar();
    expect(screen.getByRole('main').className).toContain('pb-[calc(var(--spacing-navegacao)+env(safe-area-inset-bottom))]');
    expect(screen.getByRole('navigation').className).toContain('inset-x-seguro');
  });

  it('menu funciona por teclado', async () => {
    definirLargura(1440);
    const usuaria = userEvent.setup();
    renderizar('/oraculo');
    await usuaria.tab();
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Pular para o conteúdo' }));
    await usuaria.tab();
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Artemis Hub, ir para o início' }));
    await usuaria.tab();
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Meus Alvos' }));
    await usuaria.tab();
    await usuaria.tab();
    const rede = screen.getByRole('link', { name: 'Rede Artemis' });
    expect(document.activeElement).toBe(rede);
    await usuaria.keyboard('{Enter}');
    expect(rede.getAttribute('aria-current')).toBe('page');
  });

  describe('com o teclado do celular aberto', () => {
    let remover = () => {};
    afterEach(() => remover());

    function abrirTeclado() {
      definirLargura(390);
      const simulada = simularJanelaVisual(390, 844);
      remover = simulada.remover;
      const resultado = render(
        <MemoryRouter initialEntries={['/oraculo']}>
          <Estrutura abas={ABAS} iniciais="AC" titulo="Oráculo de Carreira">
            <textarea aria-label="Mensagem" />
          </Estrutura>
        </MemoryRouter>,
      );
      act(() => screen.getByRole('textbox', { name: 'Mensagem' }).focus());
      act(() => simulada.janela.mudar(544, 120));
      return { ...resultado, janela: simulada.janela };
    }

    const fundo = (container: HTMLElement) => (container.firstElementChild as HTMLElement).style.getPropertyValue('--fundo-do-chat');

    it('a navegação inferior some e o campo sobe até o teclado', () => {
      const { container } = abrirTeclado();
      expect(screen.queryByRole('navigation')).toBeNull();
      expect(fundo(container)).toBe('180px');
    });

    it('ao fechar o teclado, tudo volta', () => {
      const { container, janela } = abrirTeclado();
      act(() => janela.mudar(844));
      expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeTruthy();
      expect(fundo(container)).toBe('');
    });

    it('ao sair do campo, a navegação só volta quando o teclado desce', () => {
      const { janela } = abrirTeclado();
      act(() => screen.getByRole('textbox', { name: 'Mensagem' }).blur());
      expect(screen.queryByRole('navigation')).toBeNull();
      act(() => janela.mudar(844));
      expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeTruthy();
    });

    it('o conteúdo deixa de reservar o espaço da navegação e marca a raiz para o scroll-padding', () => {
      const { container, janela } = abrirTeclado();
      const raiz = container.firstElementChild as HTMLElement;
      expect(raiz.hasAttribute('data-teclado')).toBe(true);
      expect(screen.getByRole('main').className).not.toContain('var(--spacing-navegacao)');
      act(() => janela.mudar(844));
      expect(raiz.hasAttribute('data-teclado')).toBe(false);
      expect(screen.getByRole('main').className).toContain('pb-[calc(var(--spacing-navegacao)+env(safe-area-inset-bottom))]');
    });

    it('uma tela que abre com o teclado já aberto também esconde a navegação', () => {
      definirLargura(390);
      const simulada = simularJanelaVisual(390, 844);
      remover = simulada.remover;
      const campoDeFora = document.body.appendChild(document.createElement('textarea'));
      campoDeFora.focus();
      simulada.janela.mudar(544, 120);
      renderizar();
      expect(screen.queryByRole('navigation')).toBeNull();
      campoDeFora.remove();
    });

    it('ao sair da tela, para de ouvir a janela visual e o foco', () => {
      const { unmount, janela } = abrirTeclado();
      const daJanela = vi.spyOn(janela, 'removeEventListener');
      const doDocumento = vi.spyOn(document, 'removeEventListener');
      unmount();
      expect(daJanela.mock.calls.map(([evento]) => evento).sort()).toEqual(['resize', 'scroll']);
      expect(doDocumento.mock.calls.map(([evento]) => evento).filter((evento) => evento.startsWith('focus')).sort()).toEqual(['focusin', 'focusout']);
      doDocumento.mockRestore();
    });
  });

  it('sem janela visual (navegador antigo), a navegação inferior fica', () => {
    definirLargura(390);
    renderizar();
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeTruthy();
  });

  it.each([375, 900, 1440])('com %i px, o conteúdo de toda tela fica numa coluna centralizada, sem sobra de um lado só', (largura) => {
    definirLargura(largura);
    renderizar();
    const coluna = screen.getByRole('heading', { name: 'Página' }).parentElement;
    expect(coluna?.parentElement).toBe(screen.getByRole('main'));
    expect(coluna?.className).toContain('mx-auto');
    expect(coluna?.className).toContain('w-full');
  });
});
