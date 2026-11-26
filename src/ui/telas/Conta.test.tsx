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
const botaoSalvar = () => screen.getByRole('button', { name: 'Salvar nome' });
const campoDoNome = () => screen.getByLabelText<HTMLInputElement>('Como você quer ser chamada?');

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

  it('o nome é editável, o e-mail só leitura; nada do que fica para depois', async () => {
    const { container } = await abrirConta();
    const principal = screen.getByRole('main');
    expect(within(principal).getAllByRole('textbox')).toEqual([campoDoNome()]);
    expect(campoDoNome().value).toBe('Ana Clara');
    expect(campoDoNome().getAttribute('autocomplete')).toBe('nickname');
    expect(within(principal).getByText(USUARIA.email)).toBeTruthy();
    expect(within(principal).getAllByRole('button')).toEqual([botaoSalvar(), botaoSair()]);
    expect(principal.textContent).not.toMatch(/apagar|em breve|como usamos/i);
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

describe('Minha conta: trocar o nome', () => {
  const NOVA = { ...USUARIA, nome: 'Bia Souza' };
  const atalho = () => screen.getByRole('link', { name: 'Minha conta' });
  const naoSalvou = () => {
    expect(within(atalho()).getByText('AC')).toBeTruthy();
    expect(screen.queryByText('Nome salvo.')).toBeNull();
  };

  async function digitar(nome: string) {
    const tela = await abrirConta();
    tela.servidor.rotas['PATCH /v1/conta'] = responder(200, NOVA);
    const usuaria = userEvent.setup();
    await usuaria.clear(campoDoNome());
    if (nome) await usuaria.type(campoDoNome(), nome);
    return { ...tela, usuaria };
  }

  it('salva com um pedido só e muda avatar, tela e Início sem recarregar', async () => {
    const { servidor, usuaria } = await digitar('  Bia   Souza ');
    const resposta = adiado();
    servidor.rotas['PATCH /v1/conta'] = () => resposta.promessa;
    await usuaria.dblClick(botaoSalvar());
    await usuaria.type(campoDoNome(), '{Enter}');
    expect(servidor.quantos('PATCH /v1/conta')).toBe(1);
    expect(botaoSalvar().getAttribute('aria-busy')).toBe('true');
    naoSalvou();

    await act(async () => resposta.resolver({ status: 200, corpo: NOVA }));
    const salvo = await screen.findByText('Nome salvo.');
    expect(salvo.getAttribute('role')).toBe('status');
    expect(campoDoNome().value).toBe('Bia Souza');
    expect(within(atalho()).getByText('BS')).toBeTruthy();
    await usuaria.click(screen.getByRole('link', { name: 'Início' }));
    expect(screen.getByText(/, Bia Souza$/)).toBeTruthy();
    expect(servidor.quantos('GET /v1/conta')).toBeLessThanOrEqual(2); // só a conferência ao abrir
  });

  it('manda o que ela digitou', async () => {
    const { servidor, usuaria } = await digitar('Bia Souza');
    await usuaria.click(botaoSalvar());
    expect(servidor.pedidos.find((p) => p.rota === 'PATCH /v1/conta')?.corpo).toEqual({ nome: 'Bia Souza' });
  });

  it('sem mudança, não há pedido', async () => {
    const { servidor, usuaria } = await digitar('  Ana   Clara ');
    await usuaria.click(botaoSalvar());
    expect(await screen.findByText('Nada mudou no nome.')).toBeTruthy();
    expect(servidor.quantos('PATCH /v1/conta')).toBe(0);
  });

  it.each([
    ['', 'Diga como você quer ser chamada.'],
    ['   ', 'Diga como você quer ser chamada.'],
    ['a'.repeat(41), 'Use no máximo 40 caracteres: só o primeiro nome ou um apelido.'],
  ])('mesmas regras do cadastro: %j', async (nome, mensagem) => {
    const { servidor, usuaria } = await digitar(nome);
    await usuaria.click(botaoSalvar());
    expect(screen.getByRole('alert').textContent).toBe(mensagem);
    expect(campoDoNome().getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(campoDoNome());
    expect(servidor.quantos('PATCH /v1/conta')).toBe(0);
  });

  it('nome recusado pela API (422) ganha a mensagem do cadastro e fica no campo', async () => {
    const { servidor, usuaria } = await digitar('Bi\u200ba');
    servidor.rotas['PATCH /v1/conta'] = responder(422, { detail: [{ loc: ['body', 'nome'], msg: 'x', type: 'y' }] });
    await usuaria.click(botaoSalvar());
    expect(screen.getByRole('alert').textContent).toMatch(/sem caracteres invisíveis/);
    expect(campoDoNome().value).toBe('Bi\u200ba');
    expect(document.activeElement).toBe(campoDoNome());
    naoSalvou();
  });

  it.each([
    ['servidor fora', responder(503, {}), /fora do ar/],
    ['origem recusada', responder(403, {}), /Algo deu errado/],
    ['sem rede, e a conta continua com o nome antigo', () => 'sem-rede' as const, /Confira sua conexão/],
  ])('falha (%s) não perde o que ela digitou nem finge que salvou', async (_, falha, mensagem) => {
    const { servidor, usuaria } = await digitar('Bia Souza');
    servidor.rotas['PATCH /v1/conta'] = falha;
    await usuaria.click(botaoSalvar());
    const aviso = await screen.findByRole('alert');
    expect(aviso.textContent).toMatch(/^Seu nome não foi salvo\./);
    expect(aviso.textContent).toMatch(mensagem);
    expect(document.activeElement).toBe(aviso);
    expect(campoDoNome().value).toBe('Bia Souza');
    expect(botaoSalvar().getAttribute('aria-busy')).toBeNull();
    naoSalvou();
  });

  async function estourarOPrazo(contaDepois: Parameters<typeof servidorFalso>[0][string]) {
    const tela = await digitar('Bia Souza');
    tela.servidor.rotas['PATCH /v1/conta'] = nuncaResponde;
    tela.servidor.rotas['GET /v1/conta'] = contaDepois;
    vi.useFakeTimers();
    fireEvent.click(botaoSalvar());
    await act(() => vi.advanceTimersByTimeAsync(15_000));
    await act(() => vi.advanceTimersByTimeAsync(200));
    vi.useRealTimers();
    return tela;
  }

  it('prazo estourado e a conta já tem o nome novo: salvou', async () => {
    await estourarOPrazo(conta(NOVA));
    expect(screen.getByText('Nome salvo.')).toBeTruthy();
    expect(within(atalho()).getByText('BS')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('prazo estourado e a conta tem o nome antigo: não salvou', async () => {
    await estourarOPrazo(conta(USUARIA_COMPOSTA));
    expect(screen.getByRole('alert').textContent).toMatch(/^Seu nome não foi salvo\./);
    expect(campoDoNome().value).toBe('Bia Souza');
    naoSalvou();
  });

  it('prazo estourado e sem confirmar: não afirma nada', async () => {
    await estourarOPrazo(() => 'sem-rede');
    expect(screen.getByRole('alert').textContent).toBe(
      'Não deu para confirmar se o nome foi salvo. Confira sua conexão e tente de novo.',
    );
    expect(campoDoNome().value).toBe('Bia Souza');
    naoSalvou();
  });

  it('401 segue o fluxo de sessão expirada', async () => {
    const { servidor, usuaria } = await digitar('Bia Souza');
    servidor.rotas['PATCH /v1/conta'] = semSessao;
    await usuaria.click(botaoSalvar());
    expect(await screen.findByText('Sua sessão terminou. Entre de novo.')).toBeTruthy();
  });

  it('resposta atrasada não muda o nome de outra conta', async () => {
    const { servidor, usuaria, sessao } = await digitar('Bia Souza');
    const resposta = adiado();
    servidor.rotas['PATCH /v1/conta'] = () => resposta.promessa;
    await usuaria.click(botaoSalvar());
    await act(() => sessao().sair());

    const outra = { ...USUARIA, id: '22222222-2222-4222-8222-222222222222', nome: 'Marina' };
    servidor.rotas['POST /v1/auth/login'] = () => {
      servidor.rotas['GET /v1/conta'] = conta(outra);
      return { status: 200, corpo: {} };
    };
    await usuaria.click(await screen.findByRole('button', { name: 'Entrar' }));
    await screen.findByText(/, Marina$/);
    await act(async () => resposta.resolver({ status: 200, corpo: NOVA }));
    expect(screen.getByText(/, Marina$/)).toBeTruthy();
    expect(within(atalho()).getByText('M')).toBeTruthy();
    expect(document.body.textContent).not.toContain('Bia');
  });
});
