import { describe, expect, it, vi } from 'vitest';
import { ErroApi } from '../aplicacao/erros';
import { nuncaResponde, responder, servidorFalso } from '../testes/servidorFalso';
import { criarCurriculoHttp } from './curriculoHttp';

const LEITURA = { texto: 'Analista', origem: 'foto', modelo: 'm', trechos: [{ categoria: 'nome', texto: 'Ana Exemplo' }] };
const GUARDADO = { texto: 'Analista', origem: 'foto', modelo: 'm', atualizado_em: '2026-12-01T12:00:00Z' };
const arquivo = () => new File(['conteúdo inventado'], 'ana-exemplo.pdf', { type: 'application/pdf' });
const sinal = () => new AbortController().signal;

describe('currículo por HTTP', () => {
  it('envia o arquivo em multipart, no campo "arquivo", sem o nome original nem Content-Type à mão', async () => {
    const servidor = servidorFalso({ 'POST /v1/curriculo/leitura': responder(200, LEITURA) });
    const espiao = vi.spyOn(globalThis, 'fetch');
    expect(await criarCurriculoHttp().ler(arquivo(), sinal())).toEqual(LEITURA);
    const corpo = servidor.pedidos[0]?.corpo as FormData;
    const enviado = corpo.get('arquivo') as File;
    expect([enviado.name, enviado.size]).toEqual(['curriculo', arquivo().size]);
    expect(espiao.mock.calls[0]?.[1]?.headers).toBeUndefined();
  });

  it('a leitura espera 120 s antes de desistir', async () => {
    vi.useFakeTimers();
    servidorFalso({ 'POST /v1/curriculo/leitura': nuncaResponde });
    let falha: unknown;
    criarCurriculoHttp()
      .ler(arquivo(), sinal())
      .catch((erro: unknown) => (falha = erro));
    await vi.advanceTimersByTimeAsync(119_999);
    expect(falha).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(falha).toMatchObject({ status: 0, rede: true });
  });

  it('cancelar aborta o pedido', async () => {
    servidorFalso({ 'POST /v1/curriculo/leitura': nuncaResponde });
    const controle = new AbortController();
    const leitura = criarCurriculoHttp().ler(arquivo(), controle.signal);
    controle.abort();
    await expect(leitura).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('guarda o texto conferido', async () => {
    const servidor = servidorFalso({ 'PUT /v1/curriculo': responder(200, GUARDADO) });
    const pedido = { texto: 'Analista', origem: 'foto', modelo: 'm', retirar: ['Ana Exemplo'] } as const;
    await criarCurriculoHttp().salvar({ ...pedido, retirar: [...pedido.retirar] });
    expect(servidor.pedidos[0]?.corpo).toEqual(pedido);
  });

  it('404 ao obter quer dizer que não há; outro erro é erro', async () => {
    const servidor = servidorFalso({ 'GET /v1/curriculo': responder(404, { detail: 'x' }) });
    const porta = criarCurriculoHttp();
    expect(await porta.obter()).toBeNull();
    servidor.rotas['GET /v1/curriculo'] = responder(200, GUARDADO);
    expect(await porta.obter()).toEqual({ texto: 'Analista', atualizadoEm: GUARDADO.atualizado_em });
    servidor.rotas['GET /v1/curriculo'] = responder(503);
    await expect(porta.obter()).rejects.toBeInstanceOf(ErroApi);
  });

  it('apagar o que já não existe não é erro', async () => {
    const servidor = servidorFalso({ 'DELETE /v1/curriculo': responder(204) });
    const porta = criarCurriculoHttp();
    await porta.apagar();
    servidor.rotas['DELETE /v1/curriculo'] = responder(404, { detail: 'x' });
    await porta.apagar();
    expect(servidor.quantos('DELETE /v1/curriculo')).toBe(2);
  });
});
