import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { Carrossel, type ItemDoCarrossel } from './Carrossel';

const ITENS: ItemDoCarrossel[] = ['Um', 'Dois', 'Três', 'Quatro'].map((nome) => ({
  chave: nome,
  titulo: `Título ${nome}`,
  conteudo: <p>Texto {nome}</p>,
}));

function montar() {
  return render(<Carrossel rotulo="O que você encontra na Artemis" itens={ITENS} />);
}

const grupo = (nome: string) => screen.getByRole('group', { name: nome });

afterEach(() => vi.useRealTimers());

describe('Carrossel', () => {
  it('começa no destaque 1 e mostra "1 de 4"', () => {
    montar();
    const secao = screen.getByRole('region', { name: 'O que você encontra na Artemis' });
    expect(secao.getAttribute('aria-roledescription')).toBe('carrossel');
    expect(grupo('1 de 4: Título Um').getAttribute('aria-roledescription')).toBe('destaque');
    expect(screen.getAllByRole('group', { name: /^\d de 4: / })).toHaveLength(1);
    expect(screen.getByText('1 de 4')).toBeTruthy();
  });

  it('"Próximo destaque" avança e do 4 volta ao 1', async () => {
    const usuaria = userEvent.setup();
    montar();
    const proximo = screen.getByRole('button', { name: 'Próximo destaque' });
    await usuaria.click(proximo);
    expect(grupo('2 de 4: Título Dois')).toBeTruthy();
    await usuaria.click(proximo);
    await usuaria.click(proximo);
    expect(grupo('4 de 4: Título Quatro')).toBeTruthy();
    await usuaria.click(proximo);
    expect(grupo('1 de 4: Título Um')).toBeTruthy();
  });

  it('"Destaque anterior" do 1 vai ao 4', async () => {
    montar();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Destaque anterior' }));
    expect(grupo('4 de 4: Título Quatro')).toBeTruthy();
    expect(screen.getByText('4 de 4')).toBeTruthy();
  });

  it('o ponto "Mostrar destaque 3: título" leva ao 3 e só ele tem aria-current', async () => {
    montar();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Mostrar destaque 3: Título Três' }));
    expect(grupo('3 de 4: Título Três')).toBeTruthy();
    const pontos = screen.getAllByRole('button', { name: /^Mostrar destaque/ });
    expect(pontos).toHaveLength(4);
    expect(pontos.map((ponto) => ponto.getAttribute('aria-current'))).toEqual([null, null, 'true', null]);
  });

  it('as setas têm 48 px e os pontos, 44 px', () => {
    montar();
    for (const nome of ['Destaque anterior', 'Próximo destaque']) {
      expect(screen.getByRole('button', { name: nome }).className).toContain('size-12');
    }
    for (const ponto of screen.getAllByRole('button', { name: /^Mostrar destaque/ })) {
      expect(ponto.className).toContain('size-11');
    }
  });

  it('o foco continua no botão clicado depois da troca', async () => {
    montar();
    const proximo = screen.getByRole('button', { name: 'Próximo destaque' });
    await userEvent.setup().click(proximo);
    expect(document.activeElement).toBe(proximo);
    const ponto = screen.getByRole('button', { name: 'Mostrar destaque 4: Título Quatro' });
    await userEvent.setup().click(ponto);
    expect(document.activeElement).toBe(ponto);
  });

  it('a troca é anunciada numa região polite que já existia ao abrir', async () => {
    montar();
    const regiao = screen.getByText('Texto Um').closest('[aria-live]');
    expect(regiao?.getAttribute('aria-live')).toBe('polite');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Próximo destaque' }));
    expect(screen.getByText('Texto Dois').closest('[aria-live]')).toBe(regiao);
    expect(within(regiao as HTMLElement).queryByText('Texto Um')).toBeNull();
  });

  it('os outros destaques só reservam a altura: invisíveis, fora da leitura e do Tab, sem mudar de lugar os controles', async () => {
    montar();
    const regiao = screen.getByText('Texto Um').closest('[aria-live]') as HTMLElement;
    const medidas = Array.from(regiao.parentElement?.children ?? []).filter((filho) => filho !== regiao);
    expect(medidas.map((medida) => medida.textContent)).toEqual(['Texto Dois', 'Texto Três', 'Texto Quatro']);
    for (const medida of medidas) {
      expect(medida.getAttribute('aria-hidden')).toBe('true');
      expect(medida.hasAttribute('inert')).toBe(true);
      expect(medida.className).toContain('invisible');
    }
    await userEvent.setup().click(screen.getByRole('button', { name: 'Próximo destaque' }));
    expect(within(regiao).getByText('Texto Dois')).toBeTruthy();
    expect(screen.getAllByRole('group', { name: /^\d de 4: / })).toHaveLength(1);
  });

  it('não troca sozinho', () => {
    vi.useFakeTimers();
    montar();
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByText('1 de 4')).toBeTruthy();
    expect(grupo('1 de 4: Título Um')).toBeTruthy();
  });

  it('com rotuloVisivel, o rótulo aparece no topo e é ele que nomeia a região', () => {
    render(<Carrossel rotulo="O que você encontra na Artemis" rotuloVisivel itens={ITENS} />);
    const texto = screen.getByText('O que você encontra na Artemis');
    expect(texto.tagName).toBe('P');
    expect(screen.getByRole('region', { name: 'O que você encontra na Artemis' }).getAttribute('aria-labelledby')).toBe(
      texto.id,
    );
    expect(screen.getByRole('region').getAttribute('aria-label')).toBeNull();
  });

  it('o axe passa', async () => {
    const { container } = montar();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });
});
