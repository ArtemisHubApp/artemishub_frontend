import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { montar } from '../../testes/montar';
import { adiado, conta, nuncaResponde, responder, semSessao, servidorFalso, USUARIA } from '../../testes/servidorFalso';

const SENHA = 'senha-segura';
const EM_ANDAMENTO = 'Há um envio em andamento. Aguarde.';
const TOKEN = 'token-que-nao-se-guarda';

function loginQueFunciona() {
  const servidor = servidorFalso({
    'GET /v1/conta': semSessao,
    'POST /v1/auth/login': () => {
      servidor.rotas['GET /v1/conta'] = conta();
      return { status: 200, corpo: { token: TOKEN, tipo: 'bearer' } };
    },
  });
  return servidor;
}

async function preencherEEntrar() {
  const usuaria = userEvent.setup();
  await usuaria.type(await screen.findByLabelText('E-mail'), USUARIA.email);
  await usuaria.type(screen.getByLabelText('Senha'), SENHA);
  await usuaria.click(screen.getByRole('button', { name: 'Entrar' }));
  return usuaria;
}

const inicio = () => screen.findByRole('heading', { level: 1, name: 'Qual é o seu próximo alvo hoje?' });

describe('Entrar', () => {
  beforeEach(() => definirLargura(1280));

  it('mostra os textos aprovados e o axe passa', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao });
    const { container } = montar('/entrar');
    expect(await screen.findByRole('heading', { level: 1, name: 'Mire mais alto na sua carreira' })).toBeTruthy();
    expect(screen.getByText('Você escolhe o alvo. A Artemis te ajuda a acertar.')).toBeTruthy();
    expect(screen.queryByText(/Que bom te ver de novo/)).toBeNull();
    expect(screen.getByText(/Primeira vez por aqui\?/)).toBeTruthy();
    expect(screen.queryByText(/Ainda não tem conta/)).toBeNull();
    expect(screen.getByRole('link', { name: 'Criar conta' }).getAttribute('href')).toBe('/criar-conta');
    expect(screen.queryByText(/grátis/)).toBeNull();
    expect(container.querySelector('hr')).toBeNull();
    const formulario = container.querySelector('form');
    expect(formulario?.nextElementSibling?.textContent).toBe('Primeira vez por aqui? Criar conta');
    expect(screen.getByRole('link', { name: 'Aviso de Privacidade' }).getAttribute('href')).toBe('/privacidade');
    expect(screen.getByRole('main').textContent).toContain('Ao entrar, você segue o Aviso de Privacidade.');
    expect(screen.queryByText(/Sua sessão terminou/)).toBeNull();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('no computador, o formulário vem antes do painel de destaques, que tem um carrossel só', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao });
    montar('/entrar');
    await screen.findByRole('heading', { level: 1, name: 'Mire mais alto na sua carreira' });
    const principal = screen.getByRole('main');
    const painel = screen.getByRole('complementary');
    expect(principal.compareDocumentPosition(painel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(principal.contains(screen.getByLabelText('E-mail'))).toBe(true);
    expect(painel.contains(screen.getByRole('region', { name: 'O que você encontra na Artemis' }))).toBe(true);
    expect(screen.getAllByRole('region', { name: 'O que você encontra na Artemis' })).toHaveLength(1);
    expect(screen.getByRole('group', { name: '1 de 4: Saiba quanto o mercado paga' })).toBeTruthy();
    const sobretitulo = within(painel).getByText('O que você encontra na Artemis');
    expect(sobretitulo.tagName).toBe('P');
    expect(sobretitulo.className).not.toContain('sr-only');
  });

  it('no computador (quadro 21), a marca fica no topo, o formulário no meio e o Aviso de Privacidade no pé da coluna', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao });
    montar('/entrar');
    const titulo = await screen.findByRole('heading', { level: 1, name: 'Mire mais alto na sua carreira' });
    const principal = screen.getByRole('main');
    expect(principal.firstElementChild?.querySelector('img[alt="Artemis Hub"]')).not.toBeNull();
    expect(principal.firstElementChild?.contains(titulo)).toBe(false);
    const aviso = screen.getByRole('link', { name: 'Aviso de Privacidade' }).closest('p');
    expect(aviso?.parentElement).toBe(principal);
    expect(principal.lastElementChild).toBe(aviso);
    expect(titulo.className).toContain('text-[2.75rem]');
  });

  it('o destaque do painel traz a seção sem caixa alta e o título grande do quadro 21', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao });
    montar('/entrar');
    const destaque = await screen.findByRole('group', { name: '1 de 4: Saiba quanto o mercado paga' });
    expect(within(destaque).getByText('Salários & Mercado').className).not.toContain('uppercase');
    expect(within(destaque).getByRole('heading', { level: 2 }).className).toContain('text-5xl');
  });

  it('login certo leva ao Início', async () => {
    loginQueFunciona();
    montar('/entrar');
    await preencherEEntrar();
    const titulo = await inicio();
    await waitFor(() => expect(document.activeElement).toBe(titulo));
  });

  it.each([401, 422])('login errado (%i) mostra erro único e foca no aviso', async (status) => {
    servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': responder(status, { detail: 'x' }) });
    montar('/entrar');
    const usuaria = await preencherEEntrar();
    const aviso = await screen.findByRole('alert');
    expect(aviso.textContent).toBe('E-mail ou senha incorretos.');
    await waitFor(() => expect(document.activeElement).toBe(aviso));
    expect(screen.getByLabelText('E-mail')).toHaveProperty('value', USUARIA.email);

    screen.getByLabelText('E-mail').focus();
    await usuaria.click(screen.getByRole('button', { name: 'Entrar' }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('alert')));
    expect(screen.queryByText(/Sua sessão terminou/)).toBeNull();
  });

  it('sem rede no login diz que é a conexão, não a senha', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': () => 'sem-rede' });
    montar('/entrar');
    await preencherEEntrar();
    expect((await screen.findByRole('alert')).textContent).toMatch(/Confira sua conexão/);
  });

  it('login aceito sem sessão em seguida não finge que entrou', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': responder(200, {}) });
    montar('/entrar');
    await preencherEEntrar();
    expect((await screen.findByRole('alert')).textContent).toBe('Algo deu errado. Tente de novo em instantes.');
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeTruthy();
  });

  it('duplo envio faz um pedido', async () => {
    const resposta = adiado();
    const servidor = servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': () => resposta.promessa });
    montar('/entrar');
    const usuaria = await preencherEEntrar();
    await usuaria.type(screen.getByLabelText('Senha'), '{Enter}{Enter}');
    await usuaria.dblClick(screen.getByRole('button', { name: 'Entrar' }));
    expect(servidor.quantos('POST /v1/auth/login')).toBe(1);
    expect(screen.getByRole('button', { name: 'Entrar' }).getAttribute('aria-busy')).toBe('true');
  });

  it('a senha tem o olho, começa oculta e volta a ocultar ao enviar', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': responder(401, {}) });
    montar('/entrar');
    const campo = await screen.findByLabelText<HTMLInputElement>('Senha');
    expect(campo.type).toBe('password');
    expect(campo.getAttribute('autocomplete')).toBe('current-password');
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar senha' }));
    expect(campo.type).toBe('text');
    await userEvent.type(campo, `${SENHA}{Enter}`);
    expect(campo.type).toBe('password');
  });

  it('no envio normal basta o botão carregando: sem "envio em andamento"', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': nuncaResponde });
    montar('/entrar');
    await preencherEEntrar();
    // O aviso anunciado chega 100 ms depois; espera além disso.
    await act(() => new Promise((passou) => setTimeout(passou, 200)));
    expect(screen.getByRole('button', { name: 'Entrar' }).getAttribute('aria-busy')).toBe('true');
    expect(screen.queryByText(EM_ANDAMENTO)).toBeNull();
  });

  it('token do corpo do login não é guardado', async () => {
    const servidor = loginQueFunciona();
    const tela = montar('/entrar');
    await preencherEEntrar();
    await inicio();
    const guardado = [
      JSON.stringify(window.localStorage),
      JSON.stringify(window.sessionStorage),
      tela.estadosDeRota(),
      document.cookie,
      document.documentElement.outerHTML,
      JSON.stringify(tela.sessao()),
    ].join();
    expect(guardado).not.toContain(TOKEN);
    expect(guardado).not.toContain(SENHA);
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
    expect(servidor.corposLidos).not.toContain('POST /v1/auth/login');
  });

  it('volta à rota pedida depois de entrar', async () => {
    loginQueFunciona();
    montar('/academia');
    await preencherEEntrar();
    expect(await screen.findByRole('heading', { level: 1, name: 'Aprenda para avançar' })).toBeTruthy();
  });

  it.each(['//outro.site', 'https://outro.site/oraculo'])('destino %s é ignorado', async (voltarPara) => {
    loginQueFunciona();
    montar('/entrar', { voltarPara });
    await preencherEEntrar();
    expect(await inicio()).toBeTruthy();
  });

  describe('login que demora e ela muda de tela', () => {
    const outra = { ...USUARIA, id: '22222222-2222-4222-8222-222222222222', nome: 'Marina' };
    const link = (nome: string) => screen.getByRole('link', { name: nome });
    const titulo = () => screen.getByRole('heading', { level: 1 }).textContent;
    const botao = (nome: string) => screen.getByRole<HTMLButtonElement>('button', { name: nome });

    async function enviarEEsperar() {
      const resposta = adiado();
      const servidor = servidorFalso({
        'GET /v1/conta': semSessao,
        'POST /v1/auth/login': () => resposta.promessa,
        'POST /v1/auth/sair': responder(204),
        'POST /v1/auth/cadastro': responder(201, {}),
      });
      montar('/entrar');
      const usuaria = await preencherEEntrar();
      const concluir = async (status = 200) => {
        if (status === 200) servidor.rotas['GET /v1/conta'] = conta(outra);
        await act(async () => resposta.resolver({ status, corpo: {} }));
      };
      return { servidor, usuaria, concluir };
    }

    it('ir a Criar conta e voltar não libera um segundo login nem um cadastro', async () => {
      const { servidor, usuaria, concluir } = await enviarEEsperar();
      await usuaria.click(link('Criar conta'));
      expect(await screen.findByText(EM_ANDAMENTO)).toBeTruthy();
      await usuaria.type(screen.getByLabelText('Como você quer ser chamada?'), 'Bia');
      await usuaria.type(screen.getByLabelText('E-mail'), 'b@example.com');
      await usuaria.type(screen.getByLabelText('Senha'), SENHA);
      await usuaria.click(screen.getByRole('checkbox'));
      await usuaria.type(screen.getByLabelText('Senha'), '{Enter}');
      expect(botao('Criar conta').getAttribute('aria-busy')).toBe('true');

      await usuaria.click(link('Entrar'));
      // Saiu e voltou: esta montagem não iniciou o envio, então diz por que está bloqueada.
      expect(await screen.findByText(EM_ANDAMENTO)).toBeTruthy();
      await usuaria.type(screen.getByLabelText('E-mail'), 'b@example.com');
      await usuaria.type(screen.getByLabelText('Senha'), `${SENHA}{Enter}`);
      expect(botao('Entrar').getAttribute('aria-busy')).toBe('true');
      expect(servidor.quantos('POST /v1/auth/login')).toBe(1);
      expect(servidor.quantos('POST /v1/auth/cadastro')).toBe(0);

      // Voltou a Entrar e está esperando: entra com a conta que o cookie tem.
      await concluir();
      expect(await inicio()).toBeTruthy();
      expect(screen.getByText('Marina', { exact: false })).toBeTruthy();
    });

    it('quem ficou em Criar conta não é puxada, e a sessão é desfeita', async () => {
      const { servidor, usuaria, concluir } = await enviarEEsperar();
      await usuaria.click(link('Criar conta'));
      await concluir();
      expect(titulo()).toBe('Criar conta');
      expect(servidor.quantos('POST /v1/auth/sair')).toBe(1);
      expect(screen.queryByText(EM_ANDAMENTO)).toBeNull();
    });

    it('recusa que chega depois de ela voltar aparece na tela', async () => {
      const { usuaria, concluir } = await enviarEEsperar();
      await usuaria.click(link('Criar conta'));
      await usuaria.click(link('Entrar'));
      await concluir(401);
      expect(screen.getByRole('alert').textContent).toBe('E-mail ou senha incorretos.');
      expect(botao('Entrar').getAttribute('aria-busy')).toBeNull();
    });
  });

  describe('sem saber se há sessão depois do login', () => {
    const NAO_CONFIRMADO =
      'Não foi possível falar com a Artemis. Confira sua conexão e tente de novo. Não deu para confirmar se você entrou.';
    const AINDA_NAO = 'Você ainda não entrou. Pode tentar de novo.';
    const verificar = () => screen.getByRole('button', { name: 'Verificar de novo' });
    const noLogin = () => screen.getByRole('heading', { level: 1, name: 'Mire mais alto na sua carreira' });
    const emailDigitado = () => screen.getByLabelText('E-mail');

    const OUTRA_CONTA =
      'Não deu para confirmar sua entrada com este e-mail: há outra conta aberta neste navegador. Verificar de novo abre essa conta.';
    const PENDENTE = 'Ainda não deu para confirmar se uma tentativa anterior abriu a sessão.';
    const entrar = () => screen.getByRole('button', { name: 'Entrar' });
    const avisos = () => screen.getAllByRole('alert').map((aviso) => aviso.textContent);

    async function entrarSemRede(caminho = '/entrar') {
      const servidor = servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': () => 'sem-rede' });
      const tela = montar(caminho);
      const usuaria = userEvent.setup();
      await usuaria.type(await screen.findByLabelText('E-mail'), USUARIA.email);
      await usuaria.type(screen.getByLabelText('Senha'), SENHA);
      servidor.rotas['GET /v1/conta'] = () => 'sem-rede';
      await usuaria.click(screen.getByRole('button', { name: 'Entrar' }));
      await screen.findByRole('alert');
      return { ...tela, servidor, usuaria };
    }

    it('fica no login, com o e-mail, o erro focado e como verificar; o axe passa', async () => {
      const { container } = await entrarSemRede();
      expect(noLogin()).toBeTruthy();
      expect(screen.queryByRole('heading', { name: 'Sem conexão' })).toBeNull();
      expect(emailDigitado()).toHaveProperty('value', USUARIA.email);
      const aviso = screen.getByRole('alert');
      expect(aviso.textContent).toBe(NAO_CONFIRMADO);
      await waitFor(() => expect(document.activeElement).toBe(aviso));
      expect(verificar()).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Entrar' }).getAttribute('aria-busy')).toBeNull();
      expect(await violacoesDeAcessibilidade(container)).toEqual([]);
    });

    it('verificar com o cookie gravado mostra a sessão aberta', async () => {
      const { servidor, usuaria } = await entrarSemRede();
      servidor.rotas['GET /v1/conta'] = conta();
      await usuaria.click(verificar());
      expect(await inicio()).toBeTruthy();
    });

    it('verificar sem sessão tira o erro, diz que não entrou e mantém o e-mail e o foco', async () => {
      const { servidor, usuaria } = await entrarSemRede();
      servidor.rotas['GET /v1/conta'] = semSessao;
      await usuaria.click(verificar());
      expect(await screen.findByText(AINDA_NAO)).toBeTruthy();
      expect(screen.queryByRole('alert')).toBeNull();
      expect(emailDigitado()).toHaveProperty('value', USUARIA.email);
      expect(document.activeElement).toBe(screen.getByRole('main'));
    });

    it('verificar ainda sem rede: um pedido por vez, e o erro volta com o foco', async () => {
      const { servidor, usuaria } = await entrarSemRede();
      const resposta = adiado();
      servidor.rotas['GET /v1/conta'] = () => resposta.promessa;
      const antes = servidor.quantos('GET /v1/conta');
      await usuaria.dblClick(verificar());
      expect(verificar().getAttribute('aria-busy')).toBe('true');
      expect(servidor.quantos('GET /v1/conta')).toBe(antes + 1);
      await act(async () => resposta.resolver('sem-rede'));
      expect(emailDigitado()).toHaveProperty('value', USUARIA.email);
      expect(screen.getByRole('alert').textContent).toBe(NAO_CONFIRMADO);
      await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('alert')));
    });

    it('verificação que volta depois de um novo login é ignorada', async () => {
      const { servidor, usuaria } = await entrarSemRede();
      const atrasada = adiado();
      servidor.rotas['GET /v1/conta'] = () => atrasada.promessa;
      await usuaria.click(verificar());
      servidor.rotas['POST /v1/auth/login'] = responder(200, {});
      servidor.rotas['GET /v1/conta'] = conta();
      await usuaria.click(screen.getByRole('button', { name: 'Entrar' }));
      expect(await inicio()).toBeTruthy();
      await act(async () => atrasada.resolver({ status: 401 }));
      expect(await inicio()).toBeTruthy();
    });

    it('a dúvida continua ao ir a Criar conta e voltar', async () => {
      const { usuaria } = await entrarSemRede();
      await usuaria.click(screen.getByRole('link', { name: 'Criar conta' }));
      expect(screen.getByRole('alert').textContent).toBe(NAO_CONFIRMADO);
      expect(verificar()).toBeTruthy();
      await usuaria.click(screen.getByRole('link', { name: 'Entrar' }));
      expect(screen.getByRole('alert').textContent).toBe(NAO_CONFIRMADO);
      expect(verificar()).toBeTruthy();
    });

    it('nova tentativa recusada: sai a culpa da conexão, ficam a dúvida e o verificar', async () => {
      const { servidor, usuaria } = await entrarSemRede();
      servidor.rotas['POST /v1/auth/login'] = responder(401, {});
      await usuaria.click(entrar());
      const recusa = await screen.findByText('E-mail ou senha incorretos.');
      expect(avisos()).toEqual([PENDENTE, 'E-mail ou senha incorretos.']);
      await waitFor(() => expect(document.activeElement).toBe(recusa));
      servidor.rotas['GET /v1/conta'] = conta();
      await usuaria.click(verificar());
      expect(await inicio()).toBeTruthy();
    });

    it('cadastro recusado pela API também tira a culpa da conexão', async () => {
      const { servidor, usuaria } = await entrarSemRede();
      servidor.rotas['POST /v1/auth/cadastro'] = responder(409, {});
      await usuaria.click(screen.getByRole('link', { name: 'Criar conta' }));
      await usuaria.type(screen.getByLabelText('Como você quer ser chamada?'), 'Bia');
      await usuaria.type(screen.getByLabelText('E-mail'), 'b@example.com');
      await usuaria.type(screen.getByLabelText('Senha'), SENHA);
      await usuaria.click(screen.getByRole('checkbox'));
      await usuaria.click(screen.getByRole('button', { name: 'Criar conta' }));
      expect(await screen.findByText(/Este e-mail já tem conta/)).toBeTruthy();
      expect(screen.queryByText(NAO_CONFIRMADO)).toBeNull();
      expect(screen.getByText(PENDENTE)).toBeTruthy();
      expect(verificar()).toBeTruthy();
    });

    it('durante um login pendente, verificar fica desabilitado', async () => {
      const { servidor, usuaria } = await entrarSemRede();
      const resposta = adiado();
      servidor.rotas['POST /v1/auth/login'] = () => resposta.promessa;
      await usuaria.click(entrar());
      expect(verificar()).toHaveProperty('disabled', true);
      await act(async () => resposta.resolver({ status: 401 }));
      expect(verificar()).toHaveProperty('disabled', false);
    });

    async function tentarComOutroEmail() {
      const tela = await entrarSemRede();
      await tela.usuaria.clear(emailDigitado());
      await tela.usuaria.type(emailDigitado(), 'marina@example.com');
      tela.servidor.rotas['GET /v1/conta'] = conta();
      await tela.usuaria.click(entrar());
      await screen.findByText(OUTRA_CONTA);
      return tela;
    }

    it('sem resposta e o cookie é de outro e-mail: não abre a conta nem diz de quem é', async () => {
      await tentarComOutroEmail();
      expect(noLogin()).toBeTruthy();
      expect(screen.queryByRole('navigation')).toBeNull();
      expect(emailDigitado()).toHaveProperty('value', 'marina@example.com');
      expect(avisos()).toEqual([OUTRA_CONTA]);
      await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('alert')));
      expect(document.body.textContent).not.toContain(USUARIA.nome);
      expect(document.body.textContent).not.toContain(USUARIA.email);
    });

    it('com outra conta aberta, verificar de novo abre o que o cookie diz', async () => {
      const { usuaria } = await tentarComOutroEmail();
      await usuaria.click(verificar());
      expect(await inicio()).toBeTruthy();
    });

    it('uma recusa depois não troca o aviso de outra conta', async () => {
      const { servidor, usuaria } = await tentarComOutroEmail();
      servidor.rotas['POST /v1/auth/login'] = responder(401, {});
      await usuaria.click(entrar());
      expect(await screen.findByText('E-mail ou senha incorretos.')).toBeTruthy();
      expect(screen.getByText(OUTRA_CONTA)).toBeTruthy();
    });

    it('o mesmo e-mail com outra caixa abre a conta', async () => {
      const { servidor, usuaria } = await entrarSemRede();
      await usuaria.clear(emailDigitado());
      await usuaria.type(emailDigitado(), USUARIA.email.toUpperCase());
      servidor.rotas['GET /v1/conta'] = conta();
      await usuaria.click(entrar());
      expect(await inicio()).toBeTruthy();
    });

    it('rota protegida com a dúvida pendente: volta a Entrar, e verificar leva a ela', async () => {
      const { servidor, usuaria, ir } = await entrarSemRede();
      await act(async () => ir('/academia'));
      expect(noLogin()).toBeTruthy();
      expect(screen.queryByRole('navigation')).toBeNull();
      expect(screen.getByRole('alert').textContent).toBe(NAO_CONFIRMADO);
      servidor.rotas['GET /v1/conta'] = conta();
      await usuaria.click(verificar());
      expect(await screen.findByRole('heading', { level: 1, name: 'Aprenda para avançar' })).toBeTruthy();
    });

    it('nova tentativa sem resposta, mas conferida sem sessão, deixa só o erro de conexão', async () => {
      const { servidor, usuaria } = await entrarSemRede();
      servidor.rotas['GET /v1/conta'] = semSessao;
      await usuaria.click(screen.getByRole('button', { name: 'Entrar' }));
      await waitFor(() => expect(screen.queryByRole('button', { name: 'Verificar de novo' })).toBeNull());
      expect(screen.getByRole('alert').textContent).toMatch(/Confira sua conexão/);
    });

    it('login aceito e conferência com a API fora: fica no login e diz o que houve', async () => {
      const servidor = servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': responder(200, {}) });
      montar('/entrar');
      await screen.findByLabelText('E-mail');
      servidor.rotas['GET /v1/conta'] = responder(503, {});
      await preencherEEntrar();
      expect((await screen.findByRole('alert')).textContent).toBe(
        'A Artemis está fora do ar no momento. Tente de novo em instantes. Não deu para confirmar se você entrou.',
      );
      expect(emailDigitado()).toHaveProperty('value', USUARIA.email);
    });
  });

  describe('login sem resposta no prazo', () => {
    async function estourarOPrazo(contaDepois: Parameters<typeof servidorFalso>[0][string]) {
      const servidor = servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': nuncaResponde });
      montar('/entrar');
      const usuaria = userEvent.setup();
      await usuaria.type(await screen.findByLabelText('E-mail'), USUARIA.email);
      await usuaria.type(screen.getByLabelText('Senha'), SENHA);
      servidor.rotas['GET /v1/conta'] = contaDepois;
      vi.useFakeTimers();
      fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
      await act(() => vi.advanceTimersByTimeAsync(15_000));
      vi.useRealTimers();
    }

    it('confere a conta: se o cookie foi gravado, mostra a sessão aberta', async () => {
      await estourarOPrazo(conta());
      expect(await inicio()).toBeTruthy();
    });

    it('confere a conta: sem sessão, avisa da conexão e libera o envio', async () => {
      await estourarOPrazo(semSessao);
      expect((await screen.findByRole('alert')).textContent).toMatch(/Confira sua conexão/);
      expect(screen.getByRole('button', { name: 'Entrar' }).getAttribute('aria-busy')).toBeNull();
    });
  });
});
