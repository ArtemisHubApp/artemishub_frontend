import { describe, expect, it, vi } from 'vitest';
import { ABRIR, caminhoDa, CONVERSA, pagina, pergunta, PERGUNTAR, respondida, respostaDaArtemis } from '../testes/conversas';
import { nuncaResponde, responder, semSessao, servidorFalso } from '../testes/servidorFalso';
import { criarApi } from './api/cliente';
import { criarConversasHttp } from './conversasHttp';

describe('criarConversasHttp', () => {
  it('converte para o domínio e passa o cursor', async () => {
    servidorFalso({
      'GET /v1/conversas': pagina([CONVERSA], 'abc'),
      'GET /v1/conversas?cursor=abc': pagina([]),
      [ABRIR]: responder(200, { ...CONVERSA, mensagens: [pergunta('Oi'), respostaDaArtemis('Olá')] }),
      [PERGUNTAR]: () => respondida('Oi', 'Olá'),
    });
    const porta = criarConversasHttp();
    expect(await porta.listar()).toEqual({ itens: [{ id: CONVERSA.id, titulo: CONVERSA.titulo }], proximo: 'abc' });
    expect(await porta.listar('abc')).toEqual({ itens: [], proximo: null });
    const lidas = [
      { id: 'p1', autora: 'usuaria', texto: 'Oi', perguntaId: null },
      { id: 'r-p1', autora: 'artemis', texto: 'Olá', perguntaId: 'p1' },
    ];
    expect(await porta.obter(CONVERSA.id)).toEqual({ mensagens: lidas, usaCurriculo: false });
    expect(await porta.perguntar(CONVERSA.id, 'Oi')).toEqual(lidas);
  });

  it('o id vindo do endereço não sai da rota de conversas', async () => {
    const servidor = servidorFalso({ 'GET /v1/conversas/..%2Fconta': responder(422, { detail: [] }) });
    await expect(criarConversasHttp().obter('../conta')).rejects.toMatchObject({ status: 422 });
    expect(servidor.pedidos).toHaveLength(1);
  });

  it('a pergunta espera 75 s; os outros pedidos, 15 s', async () => {
    vi.useFakeTimers();
    servidorFalso({ [PERGUNTAR]: nuncaResponde, [ABRIR]: nuncaResponde });
    const porta = criarConversasHttp();
    const desfecho = vi.fn();
    const leitura = vi.fn();
    porta.perguntar(CONVERSA.id, 'Oi').catch(desfecho);
    porta.obter(CONVERSA.id).catch(leitura);
    await vi.advanceTimersByTimeAsync(15_000);
    expect(leitura).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(59_999);
    expect(desfecho).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(desfecho.mock.calls[0]?.[0]).toMatchObject({ rede: true });
  });

  it('apaga uma conversa e todas; apagar o que já não existe não é erro, mas outra falha é', async () => {
    const servidor = servidorFalso({ [`DELETE ${caminhoDa()}`]: responder(204), 'DELETE /v1/conversas': responder(204) });
    const porta = criarConversasHttp();
    await porta.apagar(CONVERSA.id);
    await porta.apagarTodas();
    servidor.rotas[`DELETE ${caminhoDa()}`] = responder(404, { detail: 'x' });
    await porta.apagar(CONVERSA.id);
    servidor.rotas[`DELETE ${caminhoDa()}`] = responder(503);
    await expect(porta.apagar(CONVERSA.id)).rejects.toMatchObject({ status: 503 });
    expect(servidor.quantos(`DELETE ${caminhoDa()}`)).toBe(3);
    expect(servidor.quantos('DELETE /v1/conversas')).toBe(1);
  });

  it('401 numa rota de conversas encerra a sessão', async () => {
    servidorFalso({ [`GET ${caminhoDa()}`]: semSessao });
    const api = criarApi();
    const ouvinte = vi.fn();
    api.aoPerderSessao(ouvinte);
    await criarConversasHttp(api).obter(CONVERSA.id).catch(() => {});
    expect(ouvinte).toHaveBeenCalledOnce();
  });
});
