import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { CarrosselDeslizante } from './CarrosselDeslizante';
import type { ItemDoCarrossel } from './Carrossel';

const ITENS: ItemDoCarrossel[] = ['Um', 'Dois', 'Três', 'Quatro'].map((nome) => ({
  chave: nome,
  titulo: `Título ${nome}`,
  conteudo: <p>Texto {nome}</p>,
}));

const NOME_DO_TRILHO = 'Destaques. Deslize para o lado para ver os outros.';

function montar() {
  return render(<CarrosselDeslizante rotulo="O que você encontra na Artemis" itens={ITENS} />);
}

function rolar(trilho: HTMLElement, { largura, para }: { largura: number; para: number }) {
  Object.defineProperty(trilho, 'clientWidth', { configurable: true, value: largura });
  trilho.scrollLeft = para;
  fireEvent.scroll(trilho);
}

describe('CarrosselDeslizante', () => {
  it('o trilho é uma lista focável com o rótulo dos destaques', () => {
    montar();
    const trilho = screen.getByRole('list', { name: NOME_DO_TRILHO });
    expect(trilho.getAttribute('tabindex')).toBe('0');
    expect(
      screen.getByRole('region', { name: 'O que você encontra na Artemis' }).getAttribute('aria-roledescription'),
    ).toBe('carrossel');
  });

  it('cada item é um listitem com um grupo "N de 4: título" dentro, e o grupo não é o próprio li', () => {
    montar();
    const itens = screen.getAllByRole('listitem');
    expect(itens).toHaveLength(4);
    itens.forEach((item, posicao) => {
      expect(item.getAttribute('role')).toBeNull();
      const grupo = within(item).getByRole('group', { name: `${posicao + 1} de 4: ${ITENS[posicao]?.titulo}` });
      expect(grupo.getAttribute('aria-roledescription')).toBe('destaque');
    });
  });

  it('o grupo ocupa a altura do item, para todos os cartões terem a altura do maior', () => {
    montar();
    for (const grupo of screen.getAllByRole('group', { name: /^\d de 4: / })) expect(grupo.className).toContain('h-full');
  });

  it('o contador acompanha a rolagem e fica entre 1 e 4', () => {
    montar();
    const trilho = screen.getByRole('list', { name: NOME_DO_TRILHO });
    expect(screen.getByText('1 de 4')).toBeTruthy();
    rolar(trilho, { largura: 300, para: 300 });
    expect(screen.getByText('2 de 4')).toBeTruthy();
    rolar(trilho, { largura: 300, para: 900 });
    expect(screen.getByText('4 de 4')).toBeTruthy();
    rolar(trilho, { largura: 300, para: 5000 });
    expect(screen.getByText('4 de 4')).toBeTruthy();
    rolar(trilho, { largura: 300, para: -40 });
    expect(screen.getByText('1 de 4')).toBeTruthy();
  });

  it('com o próximo cartão à mostra, o passo da rolagem é a distância entre os itens, não a largura do trilho', () => {
    montar();
    const trilho = screen.getByRole('list', { name: NOME_DO_TRILHO });
    screen.getAllByRole('listitem').forEach((item, posicao) => {
      Object.defineProperty(item, 'offsetLeft', { configurable: true, value: posicao * 300 });
    });
    rolar(trilho, { largura: 400, para: 450 });
    expect(screen.getByText('3 de 4')).toBeTruthy();
  });

  it('com largura 0 (antes do layout) o contador continua em "1 de 4"', () => {
    montar();
    rolar(screen.getByRole('list', { name: NOME_DO_TRILHO }), { largura: 0, para: 300 });
    expect(screen.getByText('1 de 4')).toBeTruthy();
    expect(screen.queryByText(/NaN/)).toBeNull();
  });

  it('os pontos só indicam: ficam escondidos do leitor de tela e não são botões', () => {
    const { container } = montar();
    const pontos = container.querySelector('[data-pontos]');
    expect(pontos?.getAttribute('aria-hidden')).toBe('true');
    expect(pontos?.children).toHaveLength(4);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('o axe passa', async () => {
    const { container } = montar();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });
});
