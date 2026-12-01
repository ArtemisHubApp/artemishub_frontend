import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { definirLargura } from '../testes/largura';
import { montar } from '../testes/montar';
import { adiado, conta, nuncaResponde, responder, semSessao, servidorFalso, USUARIA } from '../testes/servidorFalso';
import { ABAS } from './navegacao/abas';
import * as caminhos from './navegacao/caminhos';

const TITULO_DO_INICIO = 'Qual é o seu próximo alvo hoje?';
const h1 = (nome: string) => screen.getByRole('heading', { level: 1, name: nome });
const acharH1 = (nome: string) => screen.findByRole('heading', { level: 1, name: nome });

async function abrirLogada(caminho: string) {
  const servidor = servidorFalso({ 'GET /v1/conta': conta(), 'POST /v1/auth/sair': responder(204) });
  const tela = montar(caminho);
  await screen.findByRole('main');
  await screen.findByRole('navigation');
  return { ...tela, servidor };
}

describe('sessão e rotas', () => {
  it.each(['/', '/entrar', '/criar-conta'])(
    'abre logada em %s quando GET /v1/conta responde 200: vai ao Início, sem piscar o login',
    async (caminho) => {
      const resposta = adiado();
      servidorFalso({ 'GET /v1/conta': () => resposta.promessa });
      montar(caminho);
      expect(screen.getByRole('status').textContent).toBe('Carregando…');
      expect(screen.queryByLabelText('E-mail')).toBeNull();
      await act(async () => resposta.resolver({ status: 200, corpo: USUARIA }));
      expect(await acharH1(TITULO_DO_INICIO)).toBeTruthy();
      expect(screen.queryByLabelText('E-mail')).toBeNull();
    },
  );

  it.each(['/alvos', '/oraculo', '/rede'])('sem sessão, %s vai para Entrar', async (caminho) => {
    servidorFalso({ 'GET /v1/conta': semSessao });
    montar(caminho);
    expect(await acharH1('Mire mais alto na sua carreira')).toBeTruthy();
    expect(screen.queryByRole('navigation')).toBeNull();
  });

  const SEM_REDE = 'Não foi possível falar com a Artemis. Confira sua conexão e tente de novo.';
  const FORA_DO_AR = 'A Artemis está fora do ar no momento. Tente de novo em instantes.';
  const INESPERADO = 'Algo deu errado. Tente de novo em instantes.';

  it.each([
    ['sem conexão', () => 'sem-rede' as const, 'Sem conexão', SEM_REDE],
    ['500', responder(500, { detail: 'x' }), 'Algo deu errado', FORA_DO_AR],
    ['502 do proxy', responder(502), 'Algo deu errado', FORA_DO_AR],
    ['503', responder(503, { detail: 'x' }), 'Algo deu errado', FORA_DO_AR],
    ['403', responder(403, { detail: 'x' }), 'Algo deu errado', INESPERADO],
  ])('falha não desloga (%s): diz o que houve e mostra tentar de novo', async (_, falha, titulo, mensagem) => {
    const servidor = servidorFalso({ 'GET /v1/conta': falha });
    montar('/oraculo');
    expect((await screen.findByRole('alert')).textContent).toBe(mensagem);
    expect(h1(titulo)).toBeTruthy();
    expect(screen.queryByLabelText('E-mail')).toBeNull();
    servidor.rotas['GET /v1/conta'] = conta();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await acharH1('Oráculo de Carreira')).toBeTruthy();
  });

  it('"Carregando…" não fica para sempre: passado o prazo, é falta de conexão', async () => {
    vi.useFakeTimers();
    servidorFalso({ 'GET /v1/conta': nuncaResponde });
    montar('/oraculo');
    await act(() => vi.advanceTimersByTimeAsync(15_000));
    expect(h1('Sem conexão')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
  });

  it('API fora atrás do proxy: o login diz o mesmo que a recarga', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': responder(502) });
    montar('/entrar');
    await userEvent.click(await screen.findByRole('button', { name: 'Entrar' }));
    expect((await screen.findByRole('alert')).textContent).toBe(FORA_DO_AR);
  });

  it('"Tentar de novo" não deixa o foco cair: espera, nova falha e sucesso', async () => {
    const resposta = adiado();
    const servidor = servidorFalso({ 'GET /v1/conta': () => 'sem-rede' });
    montar('/oraculo');
    const tentar = () => userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await screen.findByRole('alert');
    servidor.rotas['GET /v1/conta'] = () => resposta.promessa;
    await tentar();
    expect(document.activeElement).toBe(screen.getByRole('main'));
    await act(async () => resposta.resolver('sem-rede'));
    expect(document.activeElement).toBe(screen.getByRole('main'));
    servidor.rotas['GET /v1/conta'] = conta();
    await tentar();
    const titulo = await acharH1('Oráculo de Carreira');
    await waitFor(() => expect(document.activeElement).toBe(titulo));
  });

  it('sair apaga tudo da memória e ignora respostas atrasadas', async () => {
    const { servidor, sessao } = await abrirLogada('/rede');
    await act(() => sessao().sair(USUARIA.id));
    expect(h1('Mire mais alto na sua carreira')).toBeTruthy();
    expect(servidor.quantos('POST /v1/auth/sair')).toBe(1);
    expect(sessao().usuaria).toBeNull();
    expect(screen.queryByText(USUARIA.nome, { exact: false })).toBeNull();
    expect(screen.queryByText(/Sua sessão terminou/)).toBeNull();

    // A próxima conta cai no Início, não na tela em que a anterior estava.
    const outra = { ...USUARIA, id: '22222222-2222-4222-8222-222222222222', nome: 'Marina', email: 'marina@example.com' };
    servidor.rotas['POST /v1/auth/login'] = () => {
      servidor.rotas['GET /v1/conta'] = conta(outra);
      return { status: 200, corpo: {} };
    };
    const usuaria = userEvent.setup();
    expect(screen.getByLabelText('E-mail')).toHaveProperty('value', '');
    await usuaria.type(screen.getByLabelText('E-mail'), outra.email);
    await usuaria.type(screen.getByLabelText('Senha'), 'senha-segura');
    await usuaria.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await acharH1(TITULO_DO_INICIO)).toBeTruthy();
    expect(screen.getByText('Marina', { exact: false })).toBeTruthy();
    expect(screen.queryByText(USUARIA.nome, { exact: false })).toBeNull();
  });

  it('sair pedido durante uma entrada vale depois dela: a conta não volta', async () => {
    const atrasada = adiado();
    const servidor = servidorFalso({
      'GET /v1/conta': semSessao,
      'POST /v1/auth/login': responder(200, {}),
      'POST /v1/auth/sair': responder(204),
    });
    const { sessao } = montar('/entrar');
    await screen.findByLabelText('E-mail');
    servidor.rotas['GET /v1/conta'] = () => atrasada.promessa;
    const usuaria = userEvent.setup();
    await usuaria.click(screen.getByRole('button', { name: 'Entrar' }));
    let saida!: Promise<void>;
    await act(async () => {
      saida = sessao().sair(USUARIA.id);
    });
    expect(servidor.quantos('POST /v1/auth/sair')).toBe(0);
    await act(async () => {
      atrasada.resolver({ status: 200, corpo: USUARIA });
      await saida;
    });
    expect(h1('Mire mais alto na sua carreira')).toBeTruthy();
    expect(screen.queryByText(USUARIA.nome, { exact: false })).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('sessão que acaba no meio volta a Entrar com o aviso, e a mesma tela depois', async () => {
    const { servidor, porta } = await abrirLogada('/rede');
    // Qualquer 401 de rota protegida encerra a sessão; aqui, uma conferência da conta pela porta.
    servidor.rotas['GET /v1/conta'] = semSessao;
    await act(async () => {
      await porta.obterUsuaria();
    });
    expect(h1('Mire mais alto na sua carreira')).toBeTruthy();
    const anunciado = await screen.findByText('Sua sessão terminou. Entre de novo.');
    expect(anunciado.getAttribute('role')).toBe('status');

    servidor.rotas['POST /v1/auth/login'] = () => {
      servidor.rotas['GET /v1/conta'] = conta();
      return { status: 200, corpo: {} };
    };
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await acharH1('Rede Artemis')).toBeTruthy();
  });
});

describe('telas logadas', () => {
  it.each([
    ['/rede', 'Rede Artemis'],
    ['/academia', 'Academia Artemis'],
    ['/mercado', 'Salários & Mercado'],
  ])('aba em breve %s leva ao aviso e ao botão do Oráculo', async (caminho, nome) => {
    await abrirLogada(caminho);
    expect(h1(nome)).toBeTruthy();
    expect(screen.getByText('Esta área ainda está em construção.')).toBeTruthy();
    await userEvent.click(screen.getByRole('link', { name: 'Conversar no Oráculo de Carreira' }));
    expect(h1('Oráculo de Carreira')).toBeTruthy();
  });

  it('o Oráculo mostra o texto aprovado e avisa que está em construção', async () => {
    await abrirLogada('/oraculo');
    expect(screen.getByText(/Descubra quanto o mercado paga/)).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('em construção');
  });

  it('no computador, o cabeçalho mostra a aba atual', async () => {
    definirLargura(1440);
    await abrirLogada('/academia');
    expect(screen.getByRole('banner').textContent).toContain('Academia');
  });

  it('o título da página acompanha a aba', async () => {
    await abrirLogada('/oraculo');
    expect(document.title).toBe('Oráculo de Carreira · Artemis');
    await userEvent.click(screen.getByRole('link', { name: 'Rede, em breve' }));
    expect(document.title).toBe('Rede Artemis');
  });

  it('ao trocar de aba o foco vai para o título da tela; ao abrir, fica onde estava', async () => {
    await abrirLogada('/oraculo');
    expect(document.activeElement).toBe(document.body);
    await userEvent.click(screen.getByRole('link', { name: 'Academia, em breve' }));
    expect(document.activeElement).toBe(h1('Academia Artemis'));
  });

  it('nenhuma tela fica sob /api, que o proxy manda para o backend', () => {
    const telas = [...ABAS.map((aba) => aba.caminho), ...Object.values(caminhos)];
    expect(telas.filter((caminho) => /^\/api(\/|$)/.test(caminho))).toEqual([]);
  });

  it('caminho desconhecido vai para o Início', async () => {
    await abrirLogada('/nao-existe');
    expect(h1(TITULO_DO_INICIO)).toBeTruthy();
  });
});
