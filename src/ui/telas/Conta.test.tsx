import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { montar } from '../../testes/montar';
import { adiado, conta, nuncaResponde, responder, semSessao, servidorFalso, USUARIA } from '../../testes/servidorFalso';

const USUARIA_COMPOSTA = { ...USUARIA, nome: 'Ana Clara' };
const h1 = (nome: string) => screen.getByRole('heading', { level: 1, name: nome });
const botaoSair = () => screen.getByRole('button', { name: 'Sair' });

async function abrirConta() {
  const servidor = servidorFalso({ 'GET /v1/conta': conta(USUARIA_COMPOSTA), 'POST /v1/auth/sair': responder(204) });
  const tela = montar('/conta');
  await screen.findByRole('heading', { level: 1, name: 'Minha conta' });
  return { ...tela, servidor };
}

describe('Minha conta', () => {
  it.each([375, 1440])('com %i px, o avatar com as iniciais leva a Minha conta e fica ativo', async (largura) => {
    definirLargura(largura);
    servidorFalso({ 'GET /v1/conta': conta(USUARIA_COMPOSTA) });
    montar('/alvos');
    const atalho = await screen.findByRole('link', { name: 'Minha conta' });
    expect(within(atalho).getByText('AC')).toBeTruthy();
    // No topo da barra no celular; no fim do menu lateral no computador.
    const dentroDe = screen.getByRole(largura < 1024 ? 'banner' : 'navigation');
    expect(dentroDe.contains(atalho)).toBe(true);
    if (largura >= 1024) expect(within(dentroDe).getAllByRole('link').at(-1)).toBe(atalho);

    await userEvent.click(atalho);
    expect(h1('Minha conta')).toBeTruthy();
    expect(atalho.getAttribute('aria-current')).toBe('page');
    expect(document.title).toBe('Minha conta · Artemis');
    expect(document.activeElement).toBe(h1('Minha conta'));
  });

  it('mostra nome e e-mail só para leitura, e o Sair; nada do que fica para depois', async () => {
    const { container } = await abrirConta();
    const principal = screen.getByRole('main');
    expect(within(principal).getByText('Ana Clara')).toBeTruthy();
    expect(within(principal).getByText(USUARIA.email)).toBeTruthy();
    expect(within(principal).queryByRole('textbox')).toBeNull();
    expect(within(principal).getAllByRole('button')).toEqual([botaoSair()]);
    expect(principal.textContent).not.toMatch(/apagar|em breve|seus dados/i);
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('sem sessão, /conta vai para Entrar', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao });
    montar('/conta');
    expect(await screen.findByRole('heading', { level: 1, name: 'Mire mais alto na sua carreira' })).toBeTruthy();
  });

  it('sair faz um pedido só, vai para Entrar e a próxima entrada não volta a /conta', async () => {
    const { servidor, sessao } = await abrirConta();
    const resposta = adiado();
    servidor.rotas['POST /v1/auth/sair'] = () => resposta.promessa;
    const usuaria = userEvent.setup();
    await usuaria.dblClick(botaoSair());
    await act(async () => {
      void sessao().sair();
    });
    expect(servidor.quantos('POST /v1/auth/sair')).toBe(1);
    expect(botaoSair().getAttribute('aria-busy')).toBe('true');
    expect(h1('Minha conta')).toBeTruthy();

    await act(async () => resposta.resolver({ status: 204 }));
    expect(h1('Mire mais alto na sua carreira')).toBeTruthy();
    expect(sessao().usuaria).toBeNull();
    expect(document.body.textContent).not.toContain('Ana Clara');
    expect(document.body.textContent).not.toContain(USUARIA.email);
    expect(screen.queryByText(/Sua sessão terminou/)).toBeNull();

    servidor.rotas['POST /v1/auth/login'] = () => {
      servidor.rotas['GET /v1/conta'] = conta();
      return { status: 200, corpo: {} };
    };
    await usuaria.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Qual é o seu próximo alvo hoje?' })).toBeTruthy();
  });

  it.each([
    ['sem conexão', () => 'sem-rede' as const, /Confira sua conexão/],
    ['com o servidor fora', responder(503, {}), /fora do ar/],
    ['recusado', responder(403, {}), /Algo deu errado/],
  ])('se sair falha (%s), mostra o erro e continua logada', async (_, falha, mensagem) => {
    const { servidor, sessao } = await abrirConta();
    servidor.rotas['POST /v1/auth/sair'] = falha;
    await userEvent.click(botaoSair());
    const aviso = await screen.findByRole('alert');
    expect(aviso.textContent).toMatch(/^Você continua conectada\./);
    expect(aviso.textContent).toMatch(mensagem);
    expect(document.activeElement).toBe(aviso);
    expect(h1('Minha conta')).toBeTruthy();
    expect(sessao().usuaria).not.toBeNull();
    expect(botaoSair().getAttribute('aria-busy')).toBeNull();

    // Dá para tentar de novo.
    servidor.rotas['POST /v1/auth/sair'] = responder(204);
    await userEvent.click(botaoSair());
    // O redirecionamento renderiza vazio por um instante: espera o título.
    expect(await screen.findByRole('heading', { level: 1, name: 'Mire mais alto na sua carreira' })).toBeTruthy();
  });

  it('sair sem resposta no prazo não finge que saiu', async () => {
    const { servidor } = await abrirConta();
    servidor.rotas['POST /v1/auth/sair'] = nuncaResponde;
    vi.useFakeTimers();
    fireEvent.click(botaoSair());
    await act(() => vi.advanceTimersByTimeAsync(15_000));
    expect(screen.getByRole('alert').textContent).toMatch(/^Você continua conectada\./);
    expect(h1('Minha conta')).toBeTruthy();
  });
});
