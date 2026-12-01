import { describe, expect, it, vi } from 'vitest';
import { ErroApi } from '../aplicacao/erros';
import type { PortaSessao } from '../aplicacao/sessao/PortaSessao';
import { adiado, conta, nuncaResponde, responder, semSessao, servidorFalso, USUARIA, type RespostaFalsa } from '../testes/servidorFalso';
import { criarApi } from './api/cliente';
import { criarSessaoHttp } from './sessaoHttp';

describe('criarSessaoHttp', () => {
  it('devolve a usuária quando há sessão e null sem sessão', async () => {
    const servidor = servidorFalso({ 'GET /v1/conta': conta() });
    const porta = criarSessaoHttp();
    expect(await porta.obterUsuaria()).toEqual(USUARIA);
    servidor.rotas['GET /v1/conta'] = semSessao;
    expect(await porta.obterUsuaria()).toBeNull();
  });

  it('o corpo do login, com o token, nem é lido', async () => {
    const servidor = servidorFalso({ 'POST /v1/auth/login': responder(200, { token: 'tok', tipo: 'bearer' }) });
    expect(await criarSessaoHttp().entrar('juliana@example.com', 'senha-segura')).toBeUndefined();
    expect(servidor.corposLidos).toEqual([]);
    expect(servidor.pedidos[0]?.corpo).toEqual({ email: 'juliana@example.com', senha: 'senha-segura' });
  });

  it('erro da API vira ErroApi com status, código e campos', async () => {
    servidorFalso({
      'POST /v1/auth/cadastro': responder(422, { detail: [{ loc: ['body', 'nome'], msg: 'x', type: 'y' }] }),
    });
    const dados = { nome: 'a', email: 'a@example.com', senha: 'senha-segura', consentimento: true };
    await expect(criarSessaoHttp().cadastrar(dados)).rejects.toMatchObject({ status: 422, rede: false, campos: ['nome'] });
  });

  it('sem conexão vira ErroApi de rede', async () => {
    servidorFalso({ 'GET /v1/conta': () => 'sem-rede' });
    const erro = await criarSessaoHttp().obterUsuaria().catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({ rede: true });
  });

  it('401 numa rota protegida avisa que a sessão acabou; no login, não', async () => {
    servidorFalso({ 'GET /v1/conta': semSessao, 'POST /v1/auth/login': semSessao });
    const porta = criarSessaoHttp();
    const ouvinte = vi.fn();
    porta.aoExpirar(ouvinte);
    await porta.entrar('juliana@example.com', 'errada').catch(() => {});
    expect(ouvinte).not.toHaveBeenCalled();
    await porta.obterUsuaria();
    expect(ouvinte).toHaveBeenCalledOnce();
  });

  it('resposta que chega depois de sair é descartada, e um 401 atrasado não expira nada', async () => {
    const atrasada = adiado();
    const servidor = servidorFalso({ 'GET /v1/conta': () => atrasada.promessa, 'POST /v1/auth/sair': responder(204) });
    const porta = criarSessaoHttp();
    const ouvinte = vi.fn();
    porta.aoExpirar(ouvinte);
    const pendente = porta.obterUsuaria();
    await porta.sair();
    atrasada.resolver({ status: 401 } satisfies RespostaFalsa);
    await expect(pendente).rejects.toMatchObject({ name: 'AbortError' });
    expect(ouvinte).not.toHaveBeenCalled();
    expect(servidor.quantos('POST /v1/auth/sair')).toBe(1);
  });

  it('renomear é PATCH /v1/conta, rota protegida: 401 avisa que a sessão acabou', async () => {
    const servidor = servidorFalso({ 'PATCH /v1/conta': responder(200, { ...USUARIA, nome: 'Bia' }) });
    const porta = criarSessaoHttp();
    const ouvinte = vi.fn();
    porta.aoExpirar(ouvinte);
    expect(await porta.renomear('Bia')).toEqual({ ...USUARIA, nome: 'Bia' });
    expect(servidor.pedidos[0]?.corpo).toEqual({ nome: 'Bia' });
    servidor.rotas['PATCH /v1/conta'] = semSessao;
    await expect(porta.renomear('Bia')).rejects.toMatchObject({ status: 401 });
    expect(ouvinte).toHaveBeenCalledOnce();
  });

  it('cada rota aceita um AbortSignal', async () => {
    servidorFalso({ 'GET /v1/conta': nuncaResponde });
    const controle = new AbortController();
    const pedido = criarApi().conta(controle.signal);
    controle.abort();
    await expect(pedido).rejects.toMatchObject({ name: 'AbortError' });
  });

  it.each([
    ['GET /v1/conta', (porta: PortaSessao) => porta.obterUsuaria()],
    ['POST /v1/auth/login', (porta: PortaSessao) => porta.entrar('juliana@example.com', 'senha-segura')],
    ['POST /v1/auth/sair', (porta: PortaSessao) => porta.sair()],
    [
      'POST /v1/auth/cadastro',
      (porta: PortaSessao) => porta.cadastrar({ nome: 'a', email: 'a@example.com', senha: 'senha-segura', consentimento: true }),
    ],
    ['GET /v1/consentimento', (porta: PortaSessao) => porta.textoDoConsentimento()],
    ['PATCH /v1/conta', (porta: PortaSessao) => porta.renomear('Bia')],
  ])('%s tem prazo de 15 s, tratado como falta de resposta', async (rota, chamar) => {
    vi.useFakeTimers();
    servidorFalso({ [rota]: nuncaResponde });
    let erro: unknown;
    void chamar(criarSessaoHttp()).catch((recebido: unknown) => {
      erro = recebido;
    });
    await vi.advanceTimersByTimeAsync(14_999);
    expect(erro).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(erro).toMatchObject({ rede: true, status: 0 });
  });

  it('todo pedido do app sai com o prefixo /api', async () => {
    const pedidos: string[] = [];
    vi.stubGlobal('fetch', async (caminho: string, { method = 'GET' }: RequestInit) => {
      pedidos.push(`${method} ${caminho}`);
      return new Response(JSON.stringify(USUARIA), { status: 200 });
    });
    const porta = criarSessaoHttp();
    await porta.obterUsuaria();
    await porta.entrar('juliana@example.com', 'senha-segura');
    await porta.cadastrar({ nome: 'a', email: 'a@example.com', senha: 'senha-segura', consentimento: true });
    await porta.renomear('Bia');
    await porta.textoDoConsentimento();
    await porta.sair();
    expect(pedidos).toEqual([
      'GET /api/v1/conta',
      'POST /api/v1/auth/login',
      'POST /api/v1/auth/cadastro',
      'PATCH /api/v1/conta',
      'GET /api/v1/consentimento',
      'POST /api/v1/auth/sair',
    ]);
  });

  it('o prazo também vale para o corpo que não termina de chegar', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', async (_: string, { signal }: RequestInit) => {
      const corpo = new ReadableStream({
        start(controle) {
          signal?.addEventListener('abort', () => controle.error(new DOMException('Abortado', 'AbortError')));
        },
      });
      return new Response(corpo, { status: 200 });
    });
    const pedido = criarApi().consentimento().catch((erro: unknown) => erro);
    await vi.advanceTimersByTimeAsync(15_000);
    expect(await pedido).toMatchObject({ rede: true });
  });
});
