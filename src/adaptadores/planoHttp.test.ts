import { describe, expect, it } from 'vitest';
import { ErroApi } from '../aplicacao/erros';
import { etapaNaApi, gravarEtapa, plano, VER_PLANO } from '../testes/plano';
import { responder, servidorFalso } from '../testes/servidorFalso';
import { criarPlanoHttp } from './planoHttp';

describe('plano por HTTP', () => {
  it('lê as etapas guardadas, sem a data', async () => {
    servidorFalso({ [VER_PLANO]: responder(200, plano(etapaNaApi('valor', 'faixa', 'concluida'))) });
    expect(await criarPlanoHttp().obter()).toEqual([{ alvo: 'valor', etapa: 'faixa', estado: 'concluida' }]);
  });

  it('muda o estado com PUT /v1/plano/valor/faixa e {"estado":"concluida"}', async () => {
    const servidor = servidorFalso({
      [gravarEtapa('valor', 'faixa')]: responder(200, etapaNaApi('valor', 'faixa', 'concluida')),
    });
    const gravada = await criarPlanoHttp().mudar('valor', 'faixa', 'concluida');
    expect(servidor.pedidos.at(-1)).toEqual({ rota: gravarEtapa('valor', 'faixa'), corpo: { estado: 'concluida' } });
    expect(gravada).toEqual({ alvo: 'valor', etapa: 'faixa', estado: 'concluida' });
  });

  it('422 rejeita com ErroApi', async () => {
    servidorFalso({
      [gravarEtapa('valor', 'faixa')]: responder(422, {
        detail: [{ loc: ['path', 'etapa'], msg: 'x', type: 'etapa_invalida' }],
      }),
    });
    await expect(criarPlanoHttp().mudar('valor', 'faixa', 'concluida')).rejects.toBeInstanceOf(ErroApi);
  });
});
