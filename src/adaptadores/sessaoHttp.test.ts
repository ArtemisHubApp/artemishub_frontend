import { describe, expect, it, vi } from 'vitest';
import { ErroApi } from '../aplicacao/erros';
import { adiado, conta, responder, semSessao, servidorFalso, USUARIA, type RespostaFalsa } from '../testes/servidorFalso';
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

  it('cada rota aceita um AbortSignal', async () => {
    const fetchSimulado = vi.fn().mockResolvedValue(new Response(JSON.stringify(USUARIA)));
    vi.stubGlobal('fetch', fetchSimulado);
    const { signal } = new AbortController();
    await criarApi().conta(signal);
    expect(fetchSimulado).toHaveBeenCalledWith('/v1/conta', expect.objectContaining({ signal }));
  });
});
