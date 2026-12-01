import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { montar } from '../../testes/montar';
import { conta, servidorFalso, USUARIA } from '../../testes/servidorFalso';

async function abrirAs(hora: number, minuto = 0, nome = USUARIA.nome) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 26, hora, minuto));
  servidorFalso({ 'GET /v1/conta': conta({ ...USUARIA, nome }) });
  const tela = montar('/alvos');
  await screen.findByRole('heading', { level: 1, name: 'Qual é o seu próximo alvo hoje?' });
  return tela;
}

describe('Início', () => {
  it.each([
    [4, 59, 'Boa noite'],
    [5, 0, 'Bom dia'],
    [11, 59, 'Bom dia'],
    [12, 0, 'Boa tarde'],
    [17, 59, 'Boa tarde'],
    [18, 0, 'Boa noite'],
  ])('Início saúda pelo nome conforme a hora (%i:%i)', async (hora, minuto, saudacao) => {
    await abrirAs(hora, minuto);
    expect(screen.getByText(`${saudacao}, ${USUARIA.nome}`)).toBeTruthy();
  });

  it('o nome é texto, nunca HTML', async () => {
    await abrirAs(9, 0, '<img src=x>');
    expect(screen.getByText('Bom dia, <img src=x>')).toBeTruthy();
    expect(screen.getByRole('main').querySelector('img')).toBeNull();
  });

  it('tem só a saudação, o título e o botão para o Oráculo: sem cartão nem data', async () => {
    const { container } = await abrirAs(14);
    expect(screen.getByRole('main').textContent).toBe(
      `Boa tarde, ${USUARIA.nome}Qual é o seu próximo alvo hoje?Conversar no Oráculo`,
    );
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
    await userEvent.click(screen.getByRole('link', { name: 'Conversar no Oráculo' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Oráculo de Carreira' })).toBeTruthy();
  });

  it.each([
    [375, 'Início', ['Rede, em breve', 'Academia, em breve', 'Mercado, em breve']],
    [1440, 'Meus Alvos', ['Rede Artemis, em breve', 'Academia Artemis, em breve', 'Salários & Mercado, em breve']],
  ])('com %i px, a aba Início deixa de ser "em breve" e sobram três', async (largura, aba, emBreve) => {
    definirLargura(largura);
    await abrirAs(9);
    expect(screen.getByRole('link', { name: aba }).getAttribute('aria-current')).toBe('page');
    expect(screen.getAllByRole('link', { name: /em breve/ }).map((link) => link.textContent)).toHaveLength(3);
    for (const nome of emBreve) expect(screen.getByRole('link', { name: nome })).toBeTruthy();
  });
});
