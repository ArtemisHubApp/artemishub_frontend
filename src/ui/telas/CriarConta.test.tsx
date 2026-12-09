import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { montar } from '../../testes/montar';
import { adiado, conta, nuncaResponde, responder, semSessao, servidorFalso, USUARIA } from '../../testes/servidorFalso';

const ROTULO_DO_NOME = 'Como você quer ser chamada?';
const ACEITE = 'Li e concordo com o Aviso de Privacidade';
const SENHA = 'senha-segura';
const EM_ANDAMENTO = 'Há um envio em andamento. Aguarde.';

function servidorDeCadastro() {
  const servidor = servidorFalso({
    'GET /v1/conta': semSessao,
    'GET /v1/consentimento': responder(200, { texto: 'Guardamos suas conversas.' }),
    'POST /v1/auth/cadastro': responder(201, { id: USUARIA.id }),
    'POST /v1/auth/login': () => {
      servidor.rotas['GET /v1/conta'] = conta();
      return { status: 200, corpo: { token: 't', tipo: 'bearer' } };
    },
  });
  return servidor;
}

const campo = (rotulo: string) => screen.getByLabelText<HTMLInputElement>(rotulo);
const botao = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Criar conta' });
const aceite = () => screen.getByRole<HTMLInputElement>('checkbox', { name: ACEITE });

async function preencher({ nome = USUARIA.nome, email = USUARIA.email, senha = SENHA, aceitar = true } = {}) {
  const usuaria = userEvent.setup();
  await screen.findByRole('heading', { level: 1, name: 'Criar conta' });
  await digitar(usuaria, ROTULO_DO_NOME, nome);
  await digitar(usuaria, 'E-mail', email);
  await digitar(usuaria, 'Senha', senha);
  if (aceitar) await usuaria.click(aceite());
  return usuaria;
}

async function digitar(usuaria: UserEvent, rotulo: string, texto: string) {
  await usuaria.clear(campo(rotulo));
  if (texto) await usuaria.type(campo(rotulo), texto);
}

function erroDoCampo(rotulo: string): string {
  const alvo = campo(rotulo);
  expect(alvo.getAttribute('aria-invalid')).toBe('true');
  return document.getElementById(alvo.getAttribute('aria-describedby') ?? '')?.textContent ?? '';
}

describe('CriarConta', () => {
  it('criar conta exige o aceite, que começa desmarcado; o botão fica habilitado e enviar sem ele não pede nada', async () => {
    const servidor = servidorDeCadastro();
    const { container } = montar('/criar-conta');
    const usuaria = await preencher({ aceitar: false });
    expect(aceite().checked).toBe(false);
    expect(botao().disabled).toBe(false);
    await usuaria.type(campo('Senha'), '{Enter}');
    await usuaria.click(botao());
    expect(servidor.quantos('POST /v1/auth/cadastro')).toBe(0);
    const link = screen.getByRole('link', { name: 'Aviso de Privacidade' });
    expect(link.getAttribute('href')).toBe('/privacidade');
    expect(link.parentElement?.textContent).toBe('Li e concordo com o Aviso de Privacidade');
    expect(screen.getAllByRole('link', { name: 'Aviso de Privacidade' })).toHaveLength(1);
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('criar conta entra sozinha', async () => {
    const servidor = servidorDeCadastro();
    montar('/criar-conta');
    const usuaria = await preencher();
    await usuaria.click(botao());
    expect(await screen.findByRole('heading', { level: 1, name: 'Qual é o seu próximo alvo hoje?' })).toBeTruthy();
    expect(servidor.pedidos.find((p) => p.rota === 'POST /v1/auth/cadastro')?.corpo).toEqual({
      nome: USUARIA.nome,
      email: USUARIA.email,
      senha: SENHA,
      consentimento: true,
    });
    expect(servidor.quantos('POST /v1/auth/login')).toBe(1);
  });

  it.each([
    ['', 'Diga como você quer ser chamada.'],
    ['    ', 'Diga como você quer ser chamada.'],
    ['a'.repeat(41), 'Use no máximo 40 caracteres: só o primeiro nome ou um apelido.'],
  ])('nome obrigatório: %j', async (nome, mensagem) => {
    const servidor = servidorDeCadastro();
    montar('/criar-conta');
    const usuaria = await preencher({ nome });
    await usuaria.click(botao());
    expect(erroDoCampo(ROTULO_DO_NOME)).toBe(mensagem);
    await waitFor(() => expect(document.activeElement).toBe(campo(ROTULO_DO_NOME)));
    expect(servidor.quantos('POST /v1/auth/cadastro')).toBe(0);
  });

  it('nome com caractere invisível recusado pela API ganha mensagem clara', async () => {
    const servidor = servidorDeCadastro();
    servidor.rotas['POST /v1/auth/cadastro'] = responder(422, { detail: [{ loc: ['body', 'nome'], msg: 'x', type: 'y' }] });
    montar('/criar-conta');
    const usuaria = await preencher({ nome: 'Ju​liana' });
    await usuaria.click(botao());
    expect(await screen.findByText(/sem caracteres invisíveis/)).toBeTruthy();
    expect(erroDoCampo(ROTULO_DO_NOME)).toMatch(/sem caracteres invisíveis/);
    await waitFor(() => expect(document.activeElement).toBe(campo(ROTULO_DO_NOME)));
  });

  it('senha de 7 caracteres: mensagem clara, sem apagar o e-mail', async () => {
    const servidor = servidorDeCadastro();
    montar('/criar-conta');
    const usuaria = await preencher({ senha: '1234567' });
    await usuaria.click(botao());
    expect(erroDoCampo('Senha')).toBe('A senha precisa ter de 8 a 128 caracteres.');
    expect(document.activeElement).toBe(campo('Senha'));
    expect(campo('E-mail').value).toBe(USUARIA.email);
    expect(servidor.quantos('POST /v1/auth/cadastro')).toBe(0);

    await usuaria.type(campo('Senha'), '8');
    expect(campo('Senha').getAttribute('aria-invalid')).toBeNull();
  });

  it.each([
    [409, { detail: 'E-mail já cadastrado' }, 'Este e-mail já tem conta. Entre ou use outro.'],
    [422, { detail: [{ loc: ['body', 'email'], msg: 'x', type: 'y' }] }, 'Informe um e-mail válido.'],
  ])('e-mail recusado (%i): mensagem clara, sem apagar o e-mail', async (status, corpo, mensagem) => {
    const servidor = servidorDeCadastro();
    servidor.rotas['POST /v1/auth/cadastro'] = responder(status, corpo);
    montar('/criar-conta');
    const usuaria = await preencher();
    await usuaria.click(botao());
    expect(await screen.findByText(mensagem)).toBeTruthy();
    expect(erroDoCampo('E-mail')).toBe(mensagem);
    expect(campo('E-mail').value).toBe(USUARIA.email);
    expect(campo(ROTULO_DO_NOME).value).toBe(USUARIA.nome);
    expect(servidor.quantos('POST /v1/auth/login')).toBe(0);
  });

  it('sem rede, avisa e mantém tudo', async () => {
    const servidor = servidorDeCadastro();
    servidor.rotas['POST /v1/auth/cadastro'] = () => 'sem-rede';
    montar('/criar-conta');
    const usuaria = await preencher();
    await usuaria.click(botao());
    const aviso = await screen.findByRole('alert');
    expect(aviso.textContent).toMatch(/Confira sua conexão/);
    await waitFor(() => expect(document.activeElement).toBe(aviso));
    expect(campo('E-mail').value).toBe(USUARIA.email);
  });

  it('conta criada mas sem entrar: leva a Entrar e diz que a conta existe', async () => {
    const servidor = servidorDeCadastro();
    servidor.rotas['POST /v1/auth/login'] = () => 'sem-rede';
    montar('/criar-conta');
    const usuaria = await preencher();
    await usuaria.click(botao());
    expect(await screen.findByText('Conta criada. Entre para continuar.')).toBeTruthy();
    expect(screen.getByText('Conta criada. Entre para continuar.').getAttribute('role')).toBe('status');
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeTruthy();
  });

  it('conta criada e sem rede para entrar: vai a Entrar, avisa que a conta existe e deixa verificar', async () => {
    const servidor = servidorDeCadastro();
    montar('/criar-conta');
    const usuaria = await preencher();
    servidor.rotas['POST /v1/auth/login'] = () => 'sem-rede';
    servidor.rotas['GET /v1/conta'] = () => 'sem-rede';
    await usuaria.click(botao());
    expect(await screen.findByText('Conta criada. Entre para continuar.')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Sem conexão' })).toBeNull();
    expect(screen.getByRole('alert').textContent).toMatch(/Não deu para confirmar se você entrou/);
    servidor.rotas['GET /v1/conta'] = conta();
    await usuaria.click(screen.getByRole('button', { name: 'Verificar de novo' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Qual é o seu próximo alvo hoje?' })).toBeTruthy();
  });

  it('duplo envio faz um pedido', async () => {
    const resposta = adiado();
    const servidor = servidorDeCadastro();
    servidor.rotas['POST /v1/auth/cadastro'] = () => resposta.promessa;
    montar('/criar-conta');
    const usuaria = await preencher();
    await usuaria.dblClick(botao());
    await usuaria.type(campo('Senha'), '{Enter}{Enter}');
    expect(servidor.quantos('POST /v1/auth/cadastro')).toBe(1);
  });

  it('no envio normal basta o botão carregando: sem "envio em andamento"', async () => {
    servidorDeCadastro().rotas['POST /v1/auth/cadastro'] = nuncaResponde;
    montar('/criar-conta');
    const usuaria = await preencher();
    await usuaria.click(botao());
    // O aviso anunciado chega 100 ms depois; espera além disso.
    await act(() => new Promise((passou) => setTimeout(passou, 200)));
    expect(botao().getAttribute('aria-busy')).toBe('true');
    expect(screen.queryByText(EM_ANDAMENTO)).toBeNull();
  });

  it('a senha tem o olho, começa oculta e volta a ocultar ao enviar', async () => {
    servidorDeCadastro().rotas['POST /v1/auth/cadastro'] = responder(409, {});
    montar('/criar-conta');
    const usuaria = await preencher();
    expect(campo('Senha').type).toBe('password');
    expect(campo('Senha').getAttribute('autocomplete')).toBe('new-password');
    await usuaria.click(screen.getByRole('button', { name: 'Mostrar senha' }));
    expect(campo('Senha').type).toBe('text');
    await usuaria.click(botao());
    expect(campo('Senha').type).toBe('password');
    expect(campo('Senha').value).toBe(SENHA);
  });

  it('abrir o aviso e voltar mantém o cadastro, com a senha só na memória', async () => {
    servidorDeCadastro();
    const tela = montar('/criar-conta');
    const usuaria = await preencher();
    await usuaria.click(screen.getByRole('link', { name: 'Aviso de Privacidade' }));
    expect(await screen.findByText('Guardamos suas conversas.')).toBeTruthy();
    const guardado = [JSON.stringify(window.localStorage), JSON.stringify(window.sessionStorage), tela.estadosDeRota()].join();
    expect(guardado).not.toContain(SENHA);
    expect(guardado).not.toContain(USUARIA.email);

    await usuaria.click(screen.getByRole('link', { name: 'Voltar' }));
    expect(campo(ROTULO_DO_NOME).value).toBe(USUARIA.nome);
    expect(campo('E-mail').value).toBe(USUARIA.email);
    expect(campo('Senha').value).toBe(SENHA);
    expect(aceite().checked).toBe(true);
  });

  it('sair do cadastro para outra tela esquece o que foi digitado', async () => {
    servidorDeCadastro();
    montar('/criar-conta');
    const usuaria = await preencher();
    await usuaria.click(screen.getByRole('link', { name: 'Entrar' }));
    await usuaria.click(screen.getByRole('link', { name: 'Criar conta' }));
    expect(campo('E-mail').value).toBe('');
    expect(campo('Senha').value).toBe('');
    expect(aceite().checked).toBe(false);
  });

  describe('cadastro que demora e ela muda de tela', () => {
    async function enviarEEsperar() {
      const resposta = adiado();
      const servidor = servidorDeCadastro();
      servidor.rotas['POST /v1/auth/cadastro'] = () => resposta.promessa;
      servidor.rotas['POST /v1/auth/sair'] = responder(204);
      montar('/criar-conta');
      const usuaria = await preencher();
      await usuaria.click(botao());
      const concluir = (status = 201, corpo: unknown = { id: USUARIA.id }) =>
        act(async () => resposta.resolver({ status, corpo }));
      return { servidor, usuaria, concluir };
    }

    const link = (nome: string) => screen.getByRole('link', { name: nome });
    const titulo = () => screen.getByRole('heading', { level: 1 }).textContent;

    it('ir ao Aviso e voltar não permite um segundo cadastro', async () => {
      const { servidor, usuaria, concluir } = await enviarEEsperar();
      await usuaria.click(link('Aviso de Privacidade'));
      await usuaria.click(link('Voltar'));
      expect(botao().getAttribute('aria-busy')).toBe('true');
      expect(await screen.findByText(EM_ANDAMENTO)).toBeTruthy();
      await usuaria.click(botao());
      await usuaria.type(campo('Senha'), '{Enter}');
      expect(servidor.quantos('POST /v1/auth/cadastro')).toBe(1);
      await concluir();
      expect(await screen.findByRole('heading', { level: 1, name: 'Qual é o seu próximo alvo hoje?' })).toBeTruthy();
    });

    it('quem foi para Entrar não é puxada: fica lá e lê que a conta foi criada', async () => {
      const { servidor, usuaria, concluir } = await enviarEEsperar();
      await usuaria.click(link('Entrar'));
      await usuaria.type(campo('E-mail'), 'outra@example.com');
      await concluir();
      expect(await screen.findByText('Conta criada. Entre para continuar.')).toBeTruthy();
      expect(titulo()).toBe('Mire mais alto na sua carreira');
      expect(campo('E-mail').value).toBe('outra@example.com');
      expect(document.activeElement).toBe(campo('E-mail'));
      expect(servidor.quantos('POST /v1/auth/login')).toBe(0);

      await usuaria.click(link('Criar conta'));
      expect(titulo()).toBe('Criar conta');
      expect(campo('E-mail').value).toBe('');
      expect(botao().getAttribute('aria-busy')).toBeNull();
    });

    it('quem foi para Entrar enquanto o login automático demorava também não é puxada', async () => {
      const login = adiado();
      const { servidor, usuaria, concluir } = await enviarEEsperar();
      servidor.rotas['POST /v1/auth/login'] = () => login.promessa;
      await concluir();
      await usuaria.click(link('Entrar'));
      servidor.rotas['GET /v1/conta'] = conta();
      await act(async () => login.resolver({ status: 200, corpo: {} }));
      expect(await screen.findByText('Conta criada. Entre para continuar.')).toBeTruthy();
      expect(titulo()).toBe('Mire mais alto na sua carreira');
      expect(servidor.quantos('POST /v1/auth/sair')).toBe(1);
    });

    it('erro com ela em Entrar não se perde: avisa lá e mostra o motivo no cadastro', async () => {
      const { usuaria, concluir } = await enviarEEsperar();
      await usuaria.click(link('Entrar'));
      await concluir(409, { detail: 'x' });
      expect(await screen.findByText('Sua conta não foi criada. Abra Criar conta para ver o motivo.')).toBeTruthy();
      expect(titulo()).toBe('Mire mais alto na sua carreira');

      await usuaria.click(link('Criar conta'));
      expect(erroDoCampo('E-mail')).toBe('Este e-mail já tem conta. Entre ou use outro.');
      expect(campo('E-mail').value).toBe(USUARIA.email);
      expect(campo(ROTULO_DO_NOME).value).toBe(USUARIA.nome);
      // A senha não fica guardada de uma recusa que ela não estava vendo.
      expect(campo('Senha').value).toBe('');

      // Visto o motivo, sair do cadastro apaga tudo como antes.
      await usuaria.click(link('Entrar'));
      await usuaria.click(link('Criar conta'));
      expect(campo('E-mail').value).toBe('');
      expect(screen.queryByRole('alert')).toBeNull();
    });

    it('erro com ela no Aviso aparece quando voltar', async () => {
      const { usuaria, concluir } = await enviarEEsperar();
      await usuaria.click(link('Aviso de Privacidade'));
      await concluir(503, { detail: 'x' });
      await usuaria.click(link('Voltar'));
      expect(screen.getByRole('alert').textContent).toBe('A Artemis está fora do ar no momento. Tente de novo em instantes.');
      expect(campo('E-mail').value).toBe(USUARIA.email);
      expect(campo('Senha').value).toBe(SENHA);
      expect(botao().getAttribute('aria-busy')).toBeNull();
    });

    it('com o cadastro pendente, Entrar fica bloqueado e avisa; nenhum segundo POST que grave cookie', async () => {
      const { servidor, usuaria } = await enviarEEsperar();
      await usuaria.click(link('Entrar'));
      expect(await screen.findByText(EM_ANDAMENTO)).toBeTruthy();
      await usuaria.type(campo('E-mail'), 'b@example.com');
      await usuaria.type(campo('Senha'), 'senha-segura{Enter}');
      const entrar = screen.getByRole('button', { name: 'Entrar' });
      expect(entrar.getAttribute('aria-busy')).toBe('true');
      await usuaria.click(entrar);
      expect(servidor.quantos('POST /v1/auth/login')).toBe(0);
    });

    it('se desfazer o login automático falha, a tela mostra a sessão que está aberta', async () => {
      const login = adiado();
      const { servidor, usuaria, concluir } = await enviarEEsperar();
      servidor.rotas['POST /v1/auth/login'] = () => login.promessa;
      servidor.rotas['POST /v1/auth/sair'] = () => 'sem-rede';
      await concluir();
      await usuaria.click(link('Entrar'));
      servidor.rotas['GET /v1/conta'] = conta();
      await act(async () => login.resolver({ status: 200, corpo: {} }));
      expect(await screen.findByRole('heading', { level: 1, name: 'Qual é o seu próximo alvo hoje?' })).toBeTruthy();
      expect(screen.queryByText('Conta criada. Entre para continuar.')).toBeNull();
    });

    it('o prazo do cadastro libera o envio', async () => {
      servidorDeCadastro().rotas['POST /v1/auth/cadastro'] = nuncaResponde;
      montar('/criar-conta');
      await preencher();
      vi.useFakeTimers();
      fireEvent.click(botao());
      await act(() => vi.advanceTimersByTimeAsync(15_000));
      expect(screen.getByRole('alert').textContent).toMatch(/Confira sua conexão/);
      expect(botao().getAttribute('aria-busy')).toBeNull();
    });
  });
});

describe('CriarConta: aceite', () => {
  const ERRO_DO_ACEITE = 'Marque o aceite para criar sua conta.';

  it('enviar sem o aceite mostra a mensagem na caixa, anunciada, e leva o foco para ela', async () => {
    const servidor = servidorDeCadastro();
    const { container } = montar('/criar-conta');
    const usuaria = await preencher({ aceitar: false });
    await usuaria.click(botao());
    const mensagem = await screen.findByRole('alert');
    expect(mensagem.textContent).toBe(ERRO_DO_ACEITE);
    expect(aceite().getAttribute('aria-invalid')).toBe('true');
    expect(aceite().getAttribute('aria-describedby')).toBe(mensagem.id);
    expect(document.activeElement).toBe(aceite());
    expect(servidor.quantos('POST /v1/auth/cadastro')).toBe(0);
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('marcar a caixa limpa o erro, e aí o cadastro segue', async () => {
    const servidor = servidorDeCadastro();
    montar('/criar-conta');
    const usuaria = await preencher({ aceitar: false });
    await usuaria.click(botao());
    await screen.findByText(ERRO_DO_ACEITE);
    await usuaria.click(aceite());
    expect(screen.queryByText(ERRO_DO_ACEITE)).toBeNull();
    expect(aceite().getAttribute('aria-invalid')).toBeNull();
    await usuaria.click(botao());
    await waitFor(() => expect(servidor.quantos('POST /v1/auth/cadastro')).toBe(1));
  });

  it('nome vazio e sem aceite: os dois erros juntos e o foco no nome, o primeiro da tela', async () => {
    const servidor = servidorDeCadastro();
    montar('/criar-conta');
    const usuaria = await preencher({ nome: '', aceitar: false });
    await usuaria.click(botao());
    await screen.findByText(ERRO_DO_ACEITE);
    expect(erroDoCampo(ROTULO_DO_NOME)).toBe('Diga como você quer ser chamada.');
    expect(document.activeElement).toBe(campo(ROTULO_DO_NOME));
    expect(servidor.quantos('POST /v1/auth/cadastro')).toBe(0);
  });
});

describe('CriarConta: conteúdo', () => {
  it('a frase abaixo do título, a ordem do quadro e nenhum rodapé de privacidade', async () => {
    servidorDeCadastro();
    montar('/criar-conta');
    const titulo = await screen.findByRole('heading', { level: 1, name: 'Criar conta' });
    const frase = screen.getByText('Seu primeiro passo para mirar mais alto.');
    const ordem = [
      titulo,
      frase,
      campo(ROTULO_DO_NOME),
      campo('E-mail'),
      campo('Senha'),
      aceite(),
      botao(),
      screen.getByRole('link', { name: 'Entrar' }),
    ];
    ordem.reduce((anterior, atual) => {
      expect(anterior.compareDocumentPosition(atual) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      return atual;
    });
    expect(screen.getByText('Só o primeiro nome ou um apelido.')).toBeTruthy();
    expect(screen.getByText('De 8 a 128 caracteres.')).toBeTruthy();
    expect(screen.queryByText(/Ao entrar, você segue/)).toBeNull();
    expect(screen.getAllByRole('link', { name: 'Aviso de Privacidade' })).toHaveLength(1);
  });
});

describe('CriarConta: moldura', () => {
  const cartao = (elemento: HTMLElement) => elemento.closest('.rounded-cartao.bg-superficie');

  it('no computador usa a moldura de Entrar: marca no topo, formulário sem cartão e o painel de destaques depois', async () => {
    definirLargura(1280);
    servidorDeCadastro();
    const { container } = montar('/criar-conta');
    const titulo = await screen.findByRole('heading', { level: 1, name: 'Criar conta' });
    const principal = screen.getByRole('main');
    const painel = screen.getByRole('complementary');
    expect(principal.firstElementChild?.querySelector('img[alt="Artemis Hub"]')).not.toBeNull();
    expect(titulo.className).toContain('text-[2.75rem]');
    expect(cartao(titulo)).toBeNull();
    expect(principal.contains(campo('E-mail'))).toBe(true);
    expect(principal.compareDocumentPosition(painel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(painel).getAllByRole('region', { name: 'O que você encontra na Artemis' })).toHaveLength(1);
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('no celular, o formulário direto no fundo, sem cartão nem painel, com a barra de Entrar', async () => {
    definirLargura(375);
    servidorDeCadastro();
    const { container } = montar('/criar-conta');
    const titulo = await screen.findByRole('heading', { level: 1, name: 'Criar conta' });
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(cartao(titulo)).toBeNull();
    expect(titulo.className).toContain('text-[2.375rem]');
    expect(screen.getAllByRole('main')).toHaveLength(1);
    const voltar = screen.getByRole('link', { name: 'Voltar' });
    expect(voltar.getAttribute('href')).toBe('/entrar');
    expect(voltar.textContent).toBe('');
    expect(voltar.parentElement?.querySelector('img[alt="Artemis Hub"]')).not.toBeNull();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('no celular, a seta é o primeiro item do Tab e leva às boas-vindas de Entrar', async () => {
    definirLargura(375);
    servidorDeCadastro();
    montar('/criar-conta');
    await screen.findByRole('heading', { level: 1, name: 'Criar conta' });
    const usuaria = userEvent.setup();
    await usuaria.tab();
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Voltar' }));
    await usuaria.click(screen.getByRole('link', { name: 'Voltar' }));
    expect(await screen.findByRole('button', { name: 'Já tenho conta' })).toBeTruthy();
  });

  it('o que ela digitou e o foco continuam quando a largura cruza o lg', async () => {
    definirLargura(375);
    servidorDeCadastro();
    montar('/criar-conta');
    const usuaria = await preencher({ aceitar: false });
    await usuaria.click(campo('E-mail'));
    act(() => definirLargura(1280));
    expect(screen.getByRole('complementary')).toBeTruthy();
    expect(campo('E-mail').value).toBe(USUARIA.email);
    expect(document.activeElement).toBe(campo('E-mail'));
    act(() => definirLargura(375));
    expect(document.activeElement).toBe(campo('E-mail'));
  });
});
