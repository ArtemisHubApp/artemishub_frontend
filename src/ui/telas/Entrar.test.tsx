import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { montar } from '../../testes/montar';
import { adiado, conta, responder, semSessao, servidorFalso, USUARIA } from '../../testes/servidorFalso';

const SENHA = 'senha-segura';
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
  it('mostra os textos aprovados e o axe passa', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao });
    const { container } = montar('/entrar');
    expect(await screen.findByRole('heading', { level: 1, name: 'Mire mais alto na sua carreira' })).toBeTruthy();
    expect(screen.getByText('Entre para conversar com a Artemis.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Criar conta' }).getAttribute('href')).toBe('/criar-conta');
    expect(screen.queryByText(/Sua sessão terminou/)).toBeNull();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('login certo leva ao Início', async () => {
    loginQueFunciona();
    montar('/entrar');
    await preencherEEntrar();
    const titulo = await inicio();
    expect(document.activeElement).toBe(titulo);
  });

  it.each([401, 422])('login errado (%i) mostra erro único e foca no aviso', async (status) => {
    servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': responder(status, { detail: 'x' }) });
    montar('/entrar');
    const usuaria = await preencherEEntrar();
    const aviso = await screen.findByRole('alert');
    expect(aviso.textContent).toBe('E-mail ou senha incorretos.');
    expect(document.activeElement).toBe(aviso);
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

  it('token do corpo do login não é guardado', async () => {
    const servidor = loginQueFunciona();
    const tela = montar('/entrar');
    await preencherEEntrar();
    await inicio();
    const guardado = [
      JSON.stringify(window.localStorage),
      JSON.stringify(window.sessionStorage),
      JSON.stringify(window.history.state),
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
    montar('/rede');
    await preencherEEntrar();
    expect(await screen.findByRole('heading', { level: 1, name: 'Rede Artemis' })).toBeTruthy();
  });

  it.each(['//outro.site', 'https://outro.site/oraculo'])('destino %s é ignorado', async (voltarPara) => {
    loginQueFunciona();
    montar('/entrar', { voltarPara });
    await preencherEEntrar();
    expect(await inicio()).toBeTruthy();
  });
});
