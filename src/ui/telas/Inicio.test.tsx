import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { montar } from '../../testes/montar';
import { abrir as abrirOnboarding } from '../../testes/onboarding';
import { CHEIO, PERFIL_RESOLVIDO } from '../../testes/perfil';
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
  beforeEach(() => sessionStorage.clear());

  it('saúda com a inicial maiúscula mesmo se ela cadastrou em minúsculas', async () => {
    await abrirAs(20, 0, 'teste');
    expect(screen.getByText('Boa noite, Teste')).toBeTruthy();
    vi.useRealTimers();
  });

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
    expect(screen.getByText('Bom dia, <img Src=x>')).toBeTruthy();
    expect(screen.getByRole('main').querySelector('img')).toBeNull();
  });

  it('tem a saudação, o título e o botão para o Oráculo, e só o convite a recomeçar (perfil vazio): sem data', async () => {
    const { container } = await abrirAs(14);
    await screen.findByRole('link', { name: /Quer recomeçar o seu perfil\?/ });
    expect(screen.getByRole('main').textContent).toBe(
      `Boa tarde, ${USUARIA.nome}Qual é o seu próximo alvo hoje?Conversar no Oráculo` +
        'Quer recomeçar o seu perfil?Responda de novo e a Artemis volta a recomendar com o seu momento em mente.',
    );
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
    await userEvent.click(screen.getByRole('link', { name: 'Conversar no Oráculo' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Oráculo de Carreira' })).toBeTruthy();
  });

  it.each([
    [375, 'Início', ['Academia, em breve']],
    [1440, 'Meus Alvos', ['Academia Artemis, em breve']],
  ])('com %i px, Início, Mercado e Rede deixam de ser "em breve" e sobra uma', async (largura, aba, emBreve) => {
    definirLargura(largura);
    await abrirAs(9);
    expect(screen.getByRole('link', { name: aba }).getAttribute('aria-current')).toBe('page');
    expect(screen.getAllByRole('link', { name: /em breve/ }).map((link) => link.textContent)).toHaveLength(1);
    for (const nome of emBreve) expect(screen.getByRole('link', { name: nome })).toBeTruthy();
  });
});

describe('Início: retomar o onboarding', () => {
  it('dispensado com 4 respondidas mostra "faltam 2 perguntas" e leva às boas-vindas', async () => {
    await abrirOnboarding('/alvos', { ...CHEIO, onboarding: 'dispensado', uf: null, alvo: null });
    const cartao = await screen.findByRole('link', { name: /Complete seu perfil/ });
    expect(cartao.textContent).toContain('faltam 2 perguntas');
    // A barra repete o texto para quem vê; quem usa leitor de tela já ouviu "faltam 2".
    const barra = cartao.querySelector<HTMLElement>('[data-progresso]');
    expect(barra?.closest('[aria-hidden="true"]')).toBeTruthy();
    expect(parseFloat(barra?.style.width ?? '')).toBeCloseTo((4 / 6) * 100, 2);
    await userEvent.click(cartao);
    expect(await screen.findByRole('heading', { level: 1, name: 'Em que estado você mora?' })).toBeTruthy();
  });

  it('concluído com o perfil vazio (apagou as respostas) convida a recomeçar, sem barra de progresso', async () => {
    await abrirOnboarding('/alvos', PERFIL_RESOLVIDO);
    const cartao = await screen.findByRole('link', { name: /Quer recomeçar o seu perfil\?/ });
    expect(cartao.textContent).toContain('Responda de novo');
    expect(cartao.querySelector('[data-progresso]')).toBeNull();
    await userEvent.click(cartao);
    expect(await screen.findByRole('heading', { level: 1, name: 'O que você está fazendo hoje?' })).toBeTruthy();
  });

  it('dispensar o convite a recomeçar o esconde, leva o foco ao conteúdo e ele não volta ao trocar de aba', async () => {
    const { tela } = await abrirOnboarding('/alvos', PERFIL_RESOLVIDO);
    await screen.findByRole('link', { name: /Quer recomeçar o seu perfil\?/ });
    await userEvent.click(screen.getByRole('button', { name: 'Dispensar o convite para recomeçar o perfil' }));
    expect(screen.queryByRole('link', { name: /Quer recomeçar/ })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('main'));
    expect(await violacoesDeAcessibilidade(tela.container)).toEqual([]);
    await tela.ir('/oraculo');
    await screen.findByRole('heading', { level: 1, name: 'Oráculo de Carreira' });
    await tela.ir('/alvos');
    await screen.findByRole('heading', { level: 1, name: 'Qual é o seu próximo alvo hoje?' });
    expect(screen.queryByRole('link', { name: /Quer recomeçar/ })).toBeNull();
  });

  it('o cartão "Complete seu perfil" não tem botão de dispensar', async () => {
    await abrirOnboarding('/alvos', { ...CHEIO, onboarding: 'dispensado', uf: null, alvo: null });
    await screen.findByRole('link', { name: /Complete seu perfil/ });
    expect(screen.queryByRole('button', { name: /Dispensar/ })).toBeNull();
  });

  it.each([
    ['concluído', { ...CHEIO, onboarding: 'concluido' as const, uf: null }],
    ['com as 6 respondidas', { ...CHEIO, onboarding: 'dispensado' as const }],
  ])('%s, não aparece', async (_, perfil) => {
    const { tela } = await abrirOnboarding('/alvos', perfil);
    await screen.findByRole('heading', { level: 1, name: 'Qual é o seu próximo alvo hoje?' });
    await new Promise((pronto) => setTimeout(pronto, 50));
    expect(screen.queryByRole('link', { name: /Complete seu perfil/ })).toBeNull();
    expect(await violacoesDeAcessibilidade(tela.container)).toEqual([]);
  });
});
