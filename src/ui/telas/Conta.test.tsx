import { act, fireEvent, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { abrirFormularioDeEntrar } from '../../testes/entrada';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { montar } from '../../testes/montar';
import { adiado, conta, nuncaResponde, responder, semSessao, servidorFalso, USUARIA } from '../../testes/servidorFalso';

const USUARIA_COMPOSTA = { ...USUARIA, nome: 'Ana Clara' };
const h1 = (nome: string) => screen.getByRole('heading', { level: 1, name: nome });
const botaoSair = () => screen.getByRole('button', { name: 'Sair' });
const botaoSalvar = () => screen.getByRole('button', { name: 'Salvar nome' });
const campoDoNome = () => screen.getByLabelText<HTMLInputElement>('Como você quer ser chamada?');
const lapis = () => screen.getByRole('button', { name: 'Editar nome' });
const botaoCancelar = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Cancelar' });
const emLeitura = () => screen.queryByRole('textbox') === null;
/** Os pares de rótulo e valor mostrados em texto. */
/** Só o cartão da conta (nome e e-mail); o perfil tem os próprios testes. */
const termos = () => [...(screen.getByRole('heading', { level: 2, name: 'Sua conta' }).parentElement as HTMLElement).querySelectorAll('dt')].map((dt) => [dt.textContent, dt.nextElementSibling?.textContent]);
const nomeNaTela = () => termos().find(([rotulo]) => rotulo === 'Nome')?.[1];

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

  it('em leitura: nome e e-mail em texto, o lápis e o Sair; nada do que fica para depois', async () => {
    const { container } = await abrirConta();
    const principal = screen.getByRole('main');
    expect(within(principal).queryByRole('textbox')).toBeNull();
    expect(termos()).toEqual([['Nome', 'Ana Clara'], ['E-mail', USUARIA.email]]);
    // O perfil (onboarding) tem "Apagar respostas"; apagar a conta ainda fica para depois; as conversas têm o cartão delas.
    const apagarRespostas = await within(principal).findByRole('button', { name: 'Apagar respostas' });
    const apagarConversas = within(principal).getByRole('button', { name: 'Apagar todas as conversas' });
    expect(within(principal).getAllByRole('button')).toEqual([lapis(), apagarRespostas, apagarConversas, botaoSair()]);
    expect(principal.textContent).not.toMatch(/apagar conta|em breve|como usamos/i);
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('sem sessão, /conta vai para Entrar', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao });
    montar('/conta');
    expect(await screen.findByRole('heading', { level: 1, name: 'Mire mais alto na sua carreira' })).toBeTruthy();
  });

  it('Aparência vem depois de Sessão e muda o tema sem pedido à API', async () => {
    const { servidor } = await abrirConta();
    const titulos = screen.getAllByRole('heading', { level: 2 }).map((titulo) => titulo.textContent);
    expect(titulos.slice(-2)).toEqual(['Sessão', 'Aparência']);
    const pedidos = servidor.pedidos.length;
    await userEvent.click(screen.getByRole('radio', { name: 'Escuro' }));
    expect(document.documentElement.dataset.tema).toBe('escuro');
    // Leituras da tela ainda podem chegar (a CI é mais lenta); o que não pode é gravar algo.
    const depois = servidor.pedidos.slice(pedidos).map((pedido) => pedido.rota);
    expect(depois.filter((rota) => !rota.startsWith('GET '))).toEqual([]);
    // O atalho do topo e o grupo dizem o mesmo.
    expect(screen.getByRole('button', { name: 'Ativar modo claro' })).toBeTruthy();
  });

  it('sair faz um pedido só, vai para Entrar e a próxima entrada não volta a /conta', async () => {
    const { servidor, sessao } = await abrirConta();
    const resposta = adiado();
    servidor.rotas['POST /v1/auth/sair'] = () => resposta.promessa;
    const usuaria = userEvent.setup();
    await usuaria.dblClick(botaoSair());
    await act(async () => {
      void sessao().sair(USUARIA.id);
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
    await abrirFormularioDeEntrar();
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
    await waitFor(() => expect(document.activeElement).toBe(aviso));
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
  const OUTRA = { id: '22222222-2222-4222-8222-222222222222', nome: 'Marina', email: 'marina@example.com' };
  const atalho = () => screen.getByRole('link', { name: 'Minha conta' });
  const naoSalvou = () => {
    expect(within(atalho()).getByText('AC')).toBeTruthy();
    expect(screen.queryByText('Nome salvo.')).toBeNull();
  };
  /** Uma rota para cada chamada, em ordem; a última se repete. */
  const emSequencia = (...rotas: Parameters<typeof servidorFalso>[0][string][]) => {
    let chamada = 0;
    return () => (rotas[Math.min(chamada++, rotas.length - 1)] as (typeof rotas)[number])();
  };
  /** A leitura antes de gravar ainda vê a conta da tela; as seguintes, `depois`. */
  const depoisDeConferida = (depois: Parameters<typeof servidorFalso>[0][string]) => emSequencia(conta(USUARIA_COMPOSTA), depois);
  const NADA_GRAVADO =
    'A conta aberta neste navegador mudou, provavelmente em outra aba. Nada foi gravado. Esta é a conta de agora.';
  const TALVEZ_GRAVADO =
    'A conta aberta neste navegador mudou, provavelmente em outra aba. A troca de nome pode ter sido gravada: confira o nome desta conta, que é a de agora.';
  const irEVoltar = async () => {
    await userEvent.click(screen.getByRole('link', { name: 'Início' }));
    await userEvent.click(atalho());
  };

  async function editar(nome?: string) {
    const tela = await abrirConta();
    tela.servidor.rotas['PATCH /v1/conta'] = responder(200, NOVA);
    const usuaria = userEvent.setup();
    await usuaria.click(lapis());
    if (nome !== undefined) {
      await usuaria.clear(campoDoNome());
      if (nome) await usuaria.type(campoDoNome(), nome);
    }
    return { ...tela, usuaria };
  }

  it('o lápis abre a edição com o nome atual e o foco no campo', async () => {
    const { container } = await editar();
    expect(campoDoNome().value).toBe('Ana Clara');
    expect(document.activeElement).toBe(campoDoNome());
    expect(campoDoNome().getAttribute('autocomplete')).toBe('nickname');
    expect(screen.getByText('Só o primeiro nome ou um apelido.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Editar nome' })).toBeNull();
    expect(botaoSalvar()).toBeTruthy();
    expect(botaoCancelar()).toBeTruthy();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it.each([
    ['Cancelar', (u: ReturnType<typeof userEvent.setup>) => u.click(botaoCancelar())],
    ['Esc', (u: ReturnType<typeof userEvent.setup>) => u.keyboard('{Escape}')],
  ])('%s volta à leitura sem pedido, descarta o digitado e devolve o foco ao lápis', async (_, sairDaEdicao) => {
    const { servidor, usuaria } = await editar('Outro nome');
    await sairDaEdicao(usuaria);
    expect(emLeitura()).toBe(true);
    expect(nomeNaTela()).toBe('Ana Clara');
    await waitFor(() => expect(document.activeElement).toBe(lapis()));
    expect(servidor.quantos('PATCH /v1/conta')).toBe(0);
    await usuaria.click(lapis());
    expect(campoDoNome().value).toBe('Ana Clara');
  });

  it('salva com um pedido só, volta à leitura e muda avatar e Início sem recarregar', async () => {
    const { servidor, usuaria } = await editar('  Bia   Souza ');
    const resposta = adiado();
    servidor.rotas['PATCH /v1/conta'] = () => resposta.promessa;
    await usuaria.dblClick(botaoSalvar());
    await usuaria.type(campoDoNome(), '{Enter}');
    expect(servidor.quantos('PATCH /v1/conta')).toBe(1);
    expect(botaoSalvar().getAttribute('aria-busy')).toBe('true');
    // O pedido já foi: não há como cancelar.
    expect(botaoCancelar().disabled).toBe(true);
    await usuaria.type(campoDoNome(), '{Escape}');
    expect(emLeitura()).toBe(false);
    naoSalvou();

    await act(async () => resposta.resolver({ status: 200, corpo: NOVA }));
    const salvo = await screen.findByText('Nome salvo.');
    expect(salvo.getAttribute('role')).toBe('status');
    expect(emLeitura()).toBe(true);
    expect(nomeNaTela()).toBe('Bia Souza');
    await waitFor(() => expect(document.activeElement).toBe(lapis()));
    expect(within(atalho()).getByText('BS')).toBeTruthy();
    await usuaria.click(screen.getByRole('link', { name: 'Início' }));
    expect(screen.getByText(/, Bia Souza$/)).toBeTruthy();
  });

  it('manda o que ela digitou', async () => {
    const { servidor, usuaria } = await editar('Bia Souza');
    await usuaria.click(botaoSalvar());
    expect(servidor.pedidos.find((p) => p.rota === 'PATCH /v1/conta')?.corpo).toEqual({ nome: 'Bia Souza' });
  });

  it('sem mudança, Salvar só fecha', async () => {
    const { servidor, usuaria } = await editar('  Ana   Clara ');
    await usuaria.click(botaoSalvar());
    expect(emLeitura()).toBe(true);
    await waitFor(() => expect(document.activeElement).toBe(lapis()));
    expect(screen.queryByText('Nome salvo.')).toBeNull();
    expect(servidor.quantos('PATCH /v1/conta')).toBe(0);
  });

  it.each([
    ['', 'Diga como você quer ser chamada.'],
    ['   ', 'Diga como você quer ser chamada.'],
    ['a'.repeat(41), 'Use no máximo 40 caracteres: só o primeiro nome ou um apelido.'],
  ])('mesmas regras do cadastro: %j', async (nome, mensagem) => {
    const { servidor, usuaria } = await editar(nome);
    await usuaria.click(botaoSalvar());
    expect(screen.getByRole('alert').textContent).toBe(mensagem);
    expect(campoDoNome().getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(campoDoNome());
    expect(servidor.quantos('PATCH /v1/conta')).toBe(0);
  });

  it('nome recusado pela API (422) continua em edição, com o texto e a mensagem do cadastro', async () => {
    const { servidor, usuaria } = await editar('Bi\u200ba');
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
    const { servidor, usuaria } = await editar('Bia Souza');
    servidor.rotas['PATCH /v1/conta'] = falha;
    await usuaria.click(botaoSalvar());
    const aviso = await screen.findByRole('alert');
    expect(aviso.textContent).toMatch(/^Seu nome não foi salvo\./);
    expect(aviso.textContent).toMatch(mensagem);
    await waitFor(() => expect(document.activeElement).toBe(aviso));
    expect(campoDoNome().value).toBe('Bia Souza');
    expect(botaoSalvar().getAttribute('aria-busy')).toBeNull();
    naoSalvou();
  });

  /** Salva com o prazo sob controle do teste e o deixa estourar. */
  async function salvarSemResposta(contaDepois: Parameters<typeof servidorFalso>[0][string]) {
    const tela = await editar('Bia Souza');
    tela.servidor.rotas['PATCH /v1/conta'] = nuncaResponde;
    tela.servidor.rotas['GET /v1/conta'] = depoisDeConferida(contaDepois);
    vi.useFakeTimers();
    fireEvent.click(botaoSalvar());
    await act(() => vi.advanceTimersByTimeAsync(15_000));
    await act(() => vi.advanceTimersByTimeAsync(200));
    vi.useRealTimers();
    return tela;
  }

  it('prazo estourado e a conta já tem o nome novo: salvou', async () => {
    await salvarSemResposta(conta(NOVA));
    expect(screen.getByText('Nome salvo.')).toBeTruthy();
    expect(emLeitura()).toBe(true);
    expect(nomeNaTela()).toBe('Bia Souza');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('prazo estourado e a conta tem o nome antigo: não salvou', async () => {
    await salvarSemResposta(conta(USUARIA_COMPOSTA));
    expect(screen.getByRole('alert').textContent).toMatch(/^Seu nome não foi salvo\./);
    expect(campoDoNome().value).toBe('Bia Souza');
    naoSalvou();
  });

  it('prazo estourado e sem confirmar: não afirma nada', async () => {
    await salvarSemResposta(() => 'sem-rede');
    expect(screen.getByRole('alert').textContent).toBe(
      'Não deu para confirmar se o nome foi salvo. Confira sua conexão e tente de novo.',
    );
    expect(campoDoNome().value).toBe('Bia Souza');
    naoSalvou();
  });

  it('sair da tela e voltar com o salvamento pendente: sem segundo PATCH, e o nome verdadeiro quando chegar', async () => {
    const { servidor, usuaria } = await editar('Bia Souza');
    const resposta = adiado();
    servidor.rotas['PATCH /v1/conta'] = () => resposta.promessa;
    await usuaria.click(botaoSalvar());
    await irEVoltar();
    expect(nomeNaTela()).toBe('Ana Clara');
    await usuaria.click(lapis());
    expect(botaoSalvar().getAttribute('aria-busy')).toBe('true');
    await usuaria.click(botaoSalvar());
    await usuaria.type(campoDoNome(), '{Enter}');
    expect(servidor.quantos('PATCH /v1/conta')).toBe(1);

    await act(async () => resposta.resolver({ status: 200, corpo: NOVA }));
    // O campo que ela não editou acompanha o nome novo; salvar de novo não desfaz a troca.
    expect(campoDoNome().value).toBe('Bia Souza');
    await usuaria.click(botaoSalvar());
    expect(servidor.quantos('PATCH /v1/conta')).toBe(1);
    expect(nomeNaTela()).toBe('Bia Souza');
  });

  it('o mesmo quando só a conferência depois do prazo diz que salvou', async () => {
    const confirmacao = adiado();
    const tela = await editar('Bia Souza');
    tela.servidor.rotas['PATCH /v1/conta'] = () => 'sem-rede';
    tela.servidor.rotas['GET /v1/conta'] = depoisDeConferida(() => confirmacao.promessa);
    await tela.usuaria.click(botaoSalvar());
    await irEVoltar();
    await act(async () => confirmacao.resolver({ status: 200, corpo: { ...USUARIA, nome: 'Bia Souza' } }));
    expect(nomeNaTela()).toBe('Bia Souza');
  });

  function conferirContaDeAgora() {
    expect(screen.queryByText('Nome salvo.')).toBeNull();
    expect(termos()).toEqual([['Nome', 'Marina'], ['E-mail', OUTRA.email]]);
    expect(document.body.textContent).not.toContain(USUARIA.email);
    expect(within(atalho()).getByText('M')).toBeTruthy();
  }

  it('outra aba trocou de conta: lê antes de gravar, não envia o PATCH e mostra a conta de agora', async () => {
    const { servidor, usuaria, sessao } = await editar('Bia Souza');
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    await usuaria.click(botaoSalvar());
    const aviso = await screen.findByRole('alert');
    expect(aviso.textContent).toBe(NADA_GRAVADO);
    await waitFor(() => expect(document.activeElement).toBe(aviso));
    expect(servidor.quantos('PATCH /v1/conta')).toBe(0);
    conferirContaDeAgora();
    expect(sessao().usuaria).toEqual(OUTRA);
  });

  it.each([
    ['a resposta do PATCH é de outra', responder(200, { ...OUTRA, nome: 'Bia Souza' })],
    ['o PATCH fica sem resposta e a conferência é de outra', () => 'sem-rede' as const],
  ])('troca entre a leitura e o PATCH (%s): avisa que pode ter gravado', async (_, patch) => {
    const { servidor, usuaria } = await editar('Bia Souza');
    servidor.rotas['PATCH /v1/conta'] = patch;
    servidor.rotas['GET /v1/conta'] = depoisDeConferida(conta(OUTRA));
    await usuaria.click(botaoSalvar());
    const aviso = await screen.findByRole('alert');
    expect(aviso.textContent).toBe(TALVEZ_GRAVADO);
    await waitFor(() => expect(document.activeElement).toBe(aviso));
    conferirContaDeAgora();
  });

  it('conta trocada e sem conseguir reler a sessão: não mostra a conta antiga como se fosse a atual', async () => {
    const { servidor, usuaria } = await editar('Bia Souza');
    servidor.rotas['PATCH /v1/conta'] = responder(200, OUTRA);
    servidor.rotas['GET /v1/conta'] = depoisDeConferida(() => 'sem-rede');
    await usuaria.click(botaoSalvar());
    expect(await screen.findByRole('heading', { level: 1, name: 'Sem conexão' })).toBeTruthy();
    expect(document.body.textContent).not.toContain(USUARIA.email);
  });

  it.each([
    ['sem rede', () => 'sem-rede' as const, /Confira sua conexão/],
    ['servidor fora', responder(503, {}), /fora do ar/],
  ])('se a leitura antes de gravar falha (%s), não envia o PATCH e mantém o digitado', async (_, leitura, mensagem) => {
    const { servidor, usuaria } = await editar('Bia Souza');
    servidor.rotas['GET /v1/conta'] = leitura;
    await usuaria.click(botaoSalvar());
    const aviso = await screen.findByRole('alert');
    expect(aviso.textContent).toMatch(/^Seu nome não foi salvo\./);
    expect(aviso.textContent).toMatch(mensagem);
    expect(servidor.quantos('PATCH /v1/conta')).toBe(0);
    expect(campoDoNome().value).toBe('Bia Souza');
    naoSalvou();
  });

  it('se a leitura antes de gravar estoura o prazo, não envia o PATCH', async () => {
    const { servidor } = await editar('Bia Souza');
    servidor.rotas['GET /v1/conta'] = nuncaResponde;
    vi.useFakeTimers();
    fireEvent.click(botaoSalvar());
    await act(() => vi.advanceTimersByTimeAsync(15_000));
    expect(screen.getByRole('alert').textContent).toMatch(/^Seu nome não foi salvo\..*Confira sua conexão/);
    expect(servidor.quantos('PATCH /v1/conta')).toBe(0);
    expect(campoDoNome().value).toBe('Bia Souza');
  });

  it('401 na leitura antes de gravar segue o fluxo de sessão expirada, sem PATCH', async () => {
    const { servidor, usuaria } = await editar('Bia Souza');
    servidor.rotas['GET /v1/conta'] = semSessao;
    await usuaria.click(botaoSalvar());
    expect(await screen.findByText('Sua sessão terminou. Entre de novo.')).toBeTruthy();
    expect(servidor.quantos('PATCH /v1/conta')).toBe(0);
  });

  it('com a leitura pendente, duplo clique e voltar à tela não geram outro pedido', async () => {
    const { servidor, usuaria } = await editar('Bia Souza');
    const leitura = adiado();
    servidor.rotas['GET /v1/conta'] = () => leitura.promessa;
    const leiturasAntes = servidor.quantos('GET /v1/conta');
    await usuaria.dblClick(botaoSalvar());
    await irEVoltar();
    await usuaria.click(lapis());
    expect(botaoSalvar().getAttribute('aria-busy')).toBe('true');
    await usuaria.type(campoDoNome(), '{Enter}');
    expect(servidor.quantos('GET /v1/conta')).toBe(leiturasAntes + 1);
    await act(async () => leitura.resolver({ status: 200, corpo: USUARIA_COMPOSTA }));
    expect(servidor.quantos('PATCH /v1/conta')).toBe(1);
  });

  it('401 segue o fluxo de sessão expirada', async () => {
    const { servidor, usuaria } = await editar('Bia Souza');
    servidor.rotas['PATCH /v1/conta'] = semSessao;
    await usuaria.click(botaoSalvar());
    expect(await screen.findByText('Sua sessão terminou. Entre de novo.')).toBeTruthy();
  });

  async function sairComSalvamentoPendente() {
    const tela = await editar('Bia Souza');
    const patch = adiado();
    const saida = adiado();
    tela.servidor.rotas['PATCH /v1/conta'] = () => patch.promessa;
    tela.servidor.rotas['POST /v1/auth/sair'] = () => saida.promessa;
    await tela.usuaria.click(botaoSalvar());
    await tela.usuaria.click(botaoSair());
    return { ...tela, patch, saida };
  }

  it('Sair espera o salvamento pendente, com um pedido de cada, e a próxima conta não muda', async () => {
    const { servidor, usuaria, patch, saida } = await sairComSalvamentoPendente();
    expect(botaoSair().getAttribute('aria-busy')).toBe('true');
    expect(servidor.quantos('POST /v1/auth/sair')).toBe(0);
    await act(async () => patch.resolver({ status: 200, corpo: NOVA }));
    expect(servidor.quantos('POST /v1/auth/sair')).toBe(1);
    await act(async () => saida.resolver({ status: 204 }));

    servidor.rotas['POST /v1/auth/login'] = () => {
      servidor.rotas['GET /v1/conta'] = conta(OUTRA);
      return { status: 200, corpo: {} };
    };
    await abrirFormularioDeEntrar();
    await usuaria.click(await screen.findByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText(/, Marina$/)).toBeTruthy();
    expect(document.body.textContent).not.toContain('Bia');
    expect(servidor.quantos('PATCH /v1/conta')).toBe(1);
  });

  it('depois de pedir para sair, nada mais é gravado', async () => {
    const { servidor, usuaria, patch } = await sairComSalvamentoPendente();
    await act(async () => patch.resolver({ status: 503, corpo: {} }));
    // A saída está em andamento: um novo Salvar não manda PATCH.
    await usuaria.click(botaoSalvar());
    expect(servidor.quantos('PATCH /v1/conta')).toBe(1);
  });

  it('releitura que falha depois do clique em Sair não troca a saída por uma tela de erro', async () => {
    const { servidor, patch, saida } = await sairComSalvamentoPendente();
    servidor.rotas['GET /v1/conta'] = () => 'sem-rede';
    await act(async () => patch.resolver({ status: 200, corpo: OUTRA }));
    expect(screen.queryByRole('heading', { name: /Sem conexão|Algo deu errado/ })).toBeNull();
    await act(async () => saida.resolver({ status: 204 }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Mire mais alto na sua carreira' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: /Sem conexão|Algo deu errado/ })).toBeNull();
  });
});
