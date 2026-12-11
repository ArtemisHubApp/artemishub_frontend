import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { montar } from '../../testes/montar';
import { adiado, conta, responder, semSessao, servidorFalso, USUARIA } from '../../testes/servidorFalso';

const SENHA = 'senha-segura';
const TITULO = 'Mire mais alto na sua carreira';
const FRASE = 'Você escolhe o alvo. A Artemis te ajuda a acertar.';
const TERMINOU = 'Sua sessão terminou. Entre de novo.';
const EM_ANDAMENTO = 'Há um envio em andamento. Aguarde.';

const jaTenhoConta = () => screen.getByRole('button', { name: 'Já tenho conta' });
const campoDeEmail = () => screen.queryByLabelText('E-mail');
const h1 = () => screen.getByRole('heading', { level: 1, name: TITULO });

async function abrirBoasVindas() {
  const servidor = servidorFalso({ 'GET /v1/conta': semSessao });
  const tela = montar('/entrar');
  await screen.findByRole('heading', { level: 1, name: TITULO });
  return { servidor, tela, usuaria: userEvent.setup() };
}

async function digitarEEntrar(usuaria: ReturnType<typeof userEvent.setup>) {
  await usuaria.type(screen.getByLabelText('E-mail'), USUARIA.email);
  await usuaria.type(screen.getByLabelText('Senha'), SENHA);
  await usuaria.click(screen.getByRole('button', { name: 'Entrar' }));
}

/** Ela estava logada e a sessão acabou: o app a leva a Entrar com o aviso. */
async function sessaoQueTerminou() {
  const servidor = servidorFalso({ 'GET /v1/conta': conta(), 'POST /v1/auth/sair': responder(204) });
  const tela = montar('/academia');
  await screen.findByRole('navigation');
  servidor.rotas['GET /v1/conta'] = semSessao;
  await act(async () => {
    await tela.porta.obterUsuaria();
  });
  return { servidor, tela };
}

describe('Entrar no celular', () => {
  beforeEach(() => definirLargura(390));

  it('abre nas boas-vindas: carrossel de deslizar, Criar conta e Já tenho conta, sem formulário nem painel', async () => {
    const { container } = (await abrirBoasVindas()).tela;
    expect(campoDeEmail()).toBeNull();
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(h1().className).not.toContain('sr-only');
    expect(screen.getByText(FRASE)).toBeTruthy();
    const carrossel = screen.getByRole('region', { name: 'O que você encontra na Artemis' });
    const antes = (a: Node, b: Node) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(antes(h1(), screen.getByText(FRASE))).toBe(true);
    expect(antes(screen.getByText(FRASE), carrossel)).toBe(true);
    expect(antes(carrossel, screen.getByRole('link', { name: 'Criar conta' }))).toBe(true);
    expect(antes(screen.getByRole('link', { name: 'Criar conta' }), jaTenhoConta())).toBe(true);
    const cartao = screen.getAllByRole('group', { name: /^\d de 4: / })[0]?.firstElementChild;
    expect(cartao?.className).toContain('bg-marca-escura');
    expect(cartao?.className).toContain('min-h-85');
    expect(screen.getAllByRole('region', { name: 'O que você encontra na Artemis' })).toHaveLength(1);
    expect(screen.getByRole('list', { name: 'Destaques. Deslize para o lado para ver os outros.' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Criar conta' }).getAttribute('href')).toBe('/criar-conta');
    expect(screen.queryByText(/grátis/)).toBeNull();
    expect(jaTenhoConta()).toBeTruthy();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('as boas-vindas seguem o quadro 22: marca no topo, cartões de 330 × 340 px e tudo na mesma moldura', async () => {
    await abrirBoasVindas();
    const principal = screen.getByRole('main');
    expect(principal.firstElementChild?.querySelector('img[alt="Artemis Hub"]')).not.toBeNull();
    expect(principal.contains(jaTenhoConta())).toBe(true);
    expect(h1().className).toContain('text-[2.125rem]');
    for (const item of screen.getAllByRole('listitem')) expect(item.className).toContain('w-[min(20.625rem');
    const cartao = screen.getAllByRole('group', { name: /^\d de 4: / })[0]?.firstElementChild;
    expect(cartao?.className).toContain('rounded-[1.75rem]');
    expect(within(cartao as HTMLElement).getByText('Salários & Mercado').className).not.toContain('uppercase');
  });

  it('"Já tenho conta" mostra o formulário com a frase e o Voltar, e leva o foco ao título', async () => {
    const { tela, usuaria } = await abrirBoasVindas();
    await usuaria.click(jaTenhoConta());
    expect(screen.getByLabelText('E-mail')).toBeTruthy();
    expect(screen.getByText(FRASE)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'O que você encontra na Artemis' })).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(h1()));
    expect(await violacoesDeAcessibilidade(tela.container)).toEqual([]);
  });

  it('o formulário no celular tem a barra: seta "Voltar" só com ícone à esquerda e a marca na mesma linha', async () => {
    const { usuaria } = await abrirBoasVindas();
    await usuaria.click(jaTenhoConta());
    const voltar = screen.getByRole('button', { name: 'Voltar' });
    expect(voltar.textContent).toBe('');
    expect(voltar.className).toContain('size-12');
    const barra = voltar.parentElement as HTMLElement;
    expect(barra.querySelector('img[alt="Artemis Hub"]')).not.toBeNull();
    expect(barra.contains(h1())).toBe(false);
  });

  it('a seta "Voltar" é o primeiro item do Tab no formulário do celular', async () => {
    const { usuaria } = await abrirBoasVindas();
    await usuaria.click(jaTenhoConta());
    (document.activeElement as HTMLElement).blur();
    await usuaria.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Voltar' }));
  });

  it('o formulário do celular segue a ordem aprovada e o Aviso de Privacidade fica preso no pé, fora do formulário', async () => {
    const { tela, usuaria } = await abrirBoasVindas();
    await usuaria.click(jaTenhoConta());
    const ordem = [
      h1(),
      screen.getByText(FRASE),
      screen.getByLabelText('E-mail'),
      screen.getByLabelText('Senha'),
      screen.getByRole('button', { name: 'Entrar' }),
      screen.getByRole('link', { name: 'Criar conta' }),
    ];
    ordem.reduce((anterior, atual) => {
      expect(anterior.compareDocumentPosition(atual) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      return atual;
    });
    const principal = screen.getByRole('main');
    const aviso = screen.getByRole('link', { name: 'Aviso de Privacidade' }).closest('p') as HTMLElement;
    expect(principal.lastElementChild).toBe(aviso);
    expect(aviso.closest('form')).toBeNull();
    expect(aviso.className).toContain('text-sm');
    expect(aviso.className).toContain('text-texto-suave');
    expect(screen.getAllByRole('link', { name: 'Aviso de Privacidade' })).toHaveLength(1);
    expect(await violacoesDeAcessibilidade(tela.container)).toEqual([]);
  });

  it('"Voltar" mostra as boas-vindas e leva o foco a "Já tenho conta"', async () => {
    const { usuaria } = await abrirBoasVindas();
    await usuaria.click(jaTenhoConta());
    await usuaria.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(campoDeEmail()).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(jaTenhoConta()));
  });

  it('sessão que terminou abre direto o formulário, com o aviso', async () => {
    await sessaoQueTerminou();
    expect(await screen.findByText(TERMINOU)).toBeTruthy();
    expect(screen.getByLabelText('E-mail')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Já tenho conta' })).toBeNull();
  });

  it('depois de "Voltar", o aviso não puxa o formulário de volta até ela tocar em "Já tenho conta"', async () => {
    await sessaoQueTerminou();
    await screen.findByText(TERMINOU);
    const usuaria = userEvent.setup();
    await usuaria.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(campoDeEmail()).toBeNull();
    expect(screen.queryByText(TERMINOU)).toBeNull();
    await usuaria.click(jaTenhoConta());
    expect(await screen.findByText(TERMINOU)).toBeTruthy();
  });

  it('conta criada sem entrar abre direto o formulário, com o aviso', async () => {
    const servidor = servidorFalso({
      'GET /v1/conta': semSessao,
      'GET /v1/consentimento': responder(200, { texto: 'Guardamos suas conversas.' }),
      'POST /v1/auth/cadastro': responder(201, { id: USUARIA.id }),
      'POST /v1/auth/login': () => 'sem-rede',
    });
    montar('/criar-conta');
    const usuaria = userEvent.setup();
    await screen.findByRole('heading', { level: 1, name: 'Criar conta' });
    await usuaria.type(screen.getByLabelText('Como você quer ser chamada?'), USUARIA.nome);
    await usuaria.type(screen.getByLabelText('E-mail'), USUARIA.email);
    await usuaria.type(screen.getByLabelText('Senha'), SENHA);
    await usuaria.click(screen.getByRole('checkbox', { name: 'Li e concordo com o Aviso de Privacidade' }));
    await usuaria.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(await screen.findByText('Conta criada. Entre para continuar.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeTruthy();
    expect(servidor.quantos('POST /v1/auth/cadastro')).toBe(1);
  });

  it('envio pendente de outra tela abre direto o formulário, dizendo que há um envio em andamento', async () => {
    const resposta = adiado();
    servidorFalso({
      'GET /v1/conta': semSessao,
      'POST /v1/auth/login': () => resposta.promessa,
      'POST /v1/auth/cadastro': responder(201, {}),
    });
    montar('/entrar');
    const usuaria = userEvent.setup();
    await usuaria.click(await screen.findByRole('button', { name: 'Já tenho conta' }));
    await digitarEEntrar(usuaria);
    await usuaria.click(screen.getByRole('link', { name: 'Criar conta' }));
    await usuaria.click(await screen.findByRole('link', { name: 'Entrar' }));
    expect(await screen.findByText(EM_ANDAMENTO)).toBeTruthy();
    expect(screen.getByLabelText('E-mail')).toBeTruthy();
    await act(async () => resposta.resolver({ status: 401, corpo: {} }));
  });

  it('dúvida da sessão abre direto o formulário, com "Verificar de novo"', async () => {
    const servidor = servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': () => 'sem-rede' });
    montar('/entrar');
    const usuaria = userEvent.setup();
    await usuaria.click(await screen.findByRole('button', { name: 'Já tenho conta' }));
    // Nem o login nem a conferência da conta respondem: a sessão fica em dúvida.
    servidor.rotas['GET /v1/conta'] = () => 'sem-rede';
    await digitarEEntrar(usuaria);
    await screen.findByRole('button', { name: 'Verificar de novo' });
    await usuaria.click(screen.getByRole('link', { name: 'Criar conta' }));
    await usuaria.click(await screen.findByRole('link', { name: 'Entrar' }));
    expect(await screen.findByRole('button', { name: 'Verificar de novo' })).toBeTruthy();
    expect(screen.getByLabelText('E-mail')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Já tenho conta' })).toBeNull();
  });

  it('erro de login que chega com ela já em tela larga e vira celular mantém o formulário e o e-mail', async () => {
    definirLargura(1280);
    servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': responder(401, { detail: 'x' }) });
    montar('/entrar');
    const usuaria = userEvent.setup();
    await screen.findByRole('heading', { level: 1, name: TITULO });
    await digitarEEntrar(usuaria);
    expect((await screen.findByRole('alert')).textContent).toBe('E-mail ou senha incorretos.');
    act(() => definirLargura(390));
    expect(screen.getByLabelText('E-mail')).toHaveProperty('value', USUARIA.email);
    expect(screen.getByRole('alert').textContent).toBe('E-mail ou senha incorretos.');
    expect(campoDeEmail()).not.toBeNull();
  });

  it('o erro que some no começo do novo envio não devolve a tela às boas-vindas', async () => {
    const resposta = adiado();
    let tentativa = 0;
    servidorFalso({
      'GET /v1/conta': semSessao,
      'POST /v1/auth/login': () => (++tentativa === 1 ? { status: 401, corpo: {} } : resposta.promessa),
    });
    montar('/entrar');
    const usuaria = userEvent.setup();
    await usuaria.click(await screen.findByRole('button', { name: 'Já tenho conta' }));
    await digitarEEntrar(usuaria);
    await screen.findByRole('alert');
    await usuaria.click(screen.getByRole('button', { name: 'Voltar' }));
    await usuaria.click(jaTenhoConta());
    await usuaria.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByLabelText('E-mail')).toHaveProperty('value', USUARIA.email);
    expect(screen.getByRole('button', { name: 'Entrar' }).getAttribute('aria-busy')).toBe('true');
    expect(jaTenhoConta).toThrow();
    await act(async () => resposta.resolver({ status: 401, corpo: {} }));
  });

  it('ao girar entre celular e computador no meio do login, o que ela digitou e a vista continuam', async () => {
    const { usuaria } = await abrirBoasVindas();
    await usuaria.click(jaTenhoConta());
    await usuaria.type(screen.getByLabelText('E-mail'), USUARIA.email);
    await usuaria.type(screen.getByLabelText('Senha'), SENHA);
    act(() => definirLargura(1280));
    expect(screen.getByLabelText('E-mail')).toHaveProperty('value', USUARIA.email);
    expect(screen.getByLabelText('Senha')).toHaveProperty('value', SENHA);
    expect(screen.getByRole('complementary')).toBeTruthy();
    act(() => definirLargura(390));
    expect(screen.getByLabelText('E-mail')).toHaveProperty('value', USUARIA.email);
    expect(screen.getByLabelText('Senha')).toHaveProperty('value', SENHA);
    expect(screen.queryByRole('complementary')).toBeNull();
  });

  it('quem começou a digitar no computador e a tela estreitou continua no formulário, sem tocar em nada', async () => {
    definirLargura(1280);
    const { usuaria } = await abrirBoasVindas();
    await usuaria.type(screen.getByLabelText('E-mail'), USUARIA.email);
    act(() => definirLargura(390));
    expect(campoDeEmail()).toHaveProperty('value', USUARIA.email);
    expect(screen.queryByRole('button', { name: 'Já tenho conta' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeTruthy();
  });

  it('a vista fica travada no formulário mesmo depois que a condição some (apagou o que digitou)', async () => {
    definirLargura(1280);
    const { usuaria } = await abrirBoasVindas();
    await usuaria.type(screen.getByLabelText('E-mail'), 'a');
    await usuaria.clear(screen.getByLabelText('E-mail'));
    act(() => definirLargura(390));
    expect(campoDeEmail()).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Já tenho conta' })).toBeNull();
  });

  it('erro de login que chega depois de "Voltar" traz o formulário de volta, com o foco no aviso', async () => {
    const resposta = adiado();
    servidorFalso({
      'GET /v1/conta': semSessao,
      'POST /v1/auth/login': () => resposta.promessa,
    });
    montar('/entrar');
    const usuaria = userEvent.setup();
    await usuaria.click(await screen.findByRole('button', { name: 'Já tenho conta' }));
    await digitarEEntrar(usuaria);
    await usuaria.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(campoDeEmail()).toBeNull();
    await act(async () => resposta.resolver({ status: 401, corpo: {} }));
    const alerta = await screen.findByRole('alert');
    expect(alerta.textContent).toBe('E-mail ou senha incorretos.');
    await waitFor(() => expect(document.activeElement).toBe(alerta));
    expect(screen.getByLabelText('E-mail')).toHaveProperty('value', USUARIA.email);
  });

  it('dúvida da sessão que chega depois de "Voltar" traz o formulário de volta, com "Verificar de novo"', async () => {
    const resposta = adiado();
    const servidor = servidorFalso({
      'GET /v1/conta': semSessao,
      'POST /v1/auth/login': () => resposta.promessa,
    });
    montar('/entrar');
    const usuaria = userEvent.setup();
    await usuaria.click(await screen.findByRole('button', { name: 'Já tenho conta' }));
    await digitarEEntrar(usuaria);
    await usuaria.click(screen.getByRole('button', { name: 'Voltar' }));
    servidor.rotas['GET /v1/conta'] = () => 'sem-rede';
    await act(async () => resposta.resolver('sem-rede'));
    expect(await screen.findByRole('button', { name: 'Verificar de novo' })).toBeTruthy();
    expect(screen.getByLabelText('E-mail')).toBeTruthy();
  });

  it('o foco continua no mesmo campo quando a largura muda e o formulário troca de moldura', async () => {
    const { usuaria } = await abrirBoasVindas();
    await usuaria.click(jaTenhoConta());
    await usuaria.type(screen.getByLabelText('Senha'), SENHA);
    act(() => definirLargura(1280));
    expect(document.activeElement).toBe(screen.getByLabelText('Senha'));
    act(() => definirLargura(390));
    expect(document.activeElement).toBe(screen.getByLabelText('Senha'));
  });

  it('sem foco no formulário, a troca de largura não puxa o foco para ele', async () => {
    const { usuaria } = await abrirBoasVindas();
    await usuaria.click(jaTenhoConta());
    await usuaria.type(screen.getByLabelText('E-mail'), USUARIA.email);
    await usuaria.click(screen.getByRole('button', { name: 'Voltar' }));
    await usuaria.click(jaTenhoConta());
    (document.activeElement as HTMLElement).blur();
    act(() => definirLargura(1280));
    expect(document.activeElement).toBe(document.body);
  });
});
