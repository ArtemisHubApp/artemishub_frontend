import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CHAVE_DO_TEMA } from '../../dominio/tema';
import { definirLargura } from '../../testes/largura';
import { montar } from '../../testes/montar';
import { conta, responder, semSessao, servidorFalso } from '../../testes/servidorFalso';

const atalho = () => screen.getByRole('button', { name: 'Ativar modo escuro' });

describe('atalho do tema no topo', () => {
  it.each([
    ['no computador', 1440],
    ['no celular', 375],
  ])('fica no topo das telas logadas %s e troca o tema na hora', async (_, largura) => {
    definirLargura(largura);
    servidorFalso({ 'GET /v1/conta': conta() });
    montar('/conta');
    await screen.findByRole('heading', { level: 1, name: 'Minha conta' });
    expect(within(screen.getAllByRole('banner')[0] as HTMLElement).getByRole('button', { name: 'Ativar modo escuro' })).toBeTruthy();
    await userEvent.click(atalho());
    expect(document.documentElement.dataset.tema).toBe('escuro');
    expect(localStorage.getItem(CHAVE_DO_TEMA)).toBe('escuro');
    expect(screen.getByRole('button', { name: 'Ativar modo claro' })).toBeTruthy();
  });

  it('em Entrar, no computador, nas boas-vindas do celular e no formulário do celular', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao });
    definirLargura(1440);
    const computador = montar('/entrar');
    await screen.findByLabelText('E-mail');
    expect(atalho()).toBeTruthy();
    computador.unmount();

    definirLargura(390);
    montar('/entrar');
    await screen.findByRole('button', { name: 'Já tenho conta' });
    expect(atalho()).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Já tenho conta' }));
    await screen.findByLabelText('E-mail');
    expect(atalho()).toBeTruthy();
  });

  it.each([
    ['no computador', 1440],
    ['no celular', 390],
  ])('em Criar conta, %s', async (_, largura) => {
    definirLargura(largura);
    servidorFalso({ 'GET /v1/conta': semSessao });
    montar('/criar-conta');
    await screen.findByLabelText('E-mail');
    expect(atalho()).toBeTruthy();
  });

  it('sair da conta não apaga a escolha do tema: ela é do aparelho', async () => {
    servidorFalso({ 'GET /v1/conta': conta(), 'POST /v1/auth/sair': responder(204) });
    montar('/conta');
    await screen.findByRole('heading', { level: 1, name: 'Minha conta' });
    await userEvent.click(atalho());
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }));
    await screen.findByRole('heading', { level: 1, name: 'Mire mais alto na sua carreira' });
    expect(localStorage.getItem(CHAVE_DO_TEMA)).toBe('escuro');
    expect(document.documentElement.dataset.tema).toBe('escuro');
  });
});
