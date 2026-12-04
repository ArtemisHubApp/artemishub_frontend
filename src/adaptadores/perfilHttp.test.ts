import { describe, expect, it } from 'vitest';
import { ConsentimentoDesatualizado, ErroApi } from '../aplicacao/erros';
import { CHEIO, impactoNaApi, naApi, SALVAR_IMPACTO, SALVAR_PERFIL, VER_IMPACTO, VER_PERFIL } from '../testes/perfil';
import { responder, servidorFalso } from '../testes/servidorFalso';
import { criarPerfilHttp } from './perfilHttp';

describe('perfil por HTTP', () => {
  it('lê o perfil sem a data', async () => {
    servidorFalso({ [VER_PERFIL]: responder(200, naApi(CHEIO)) });
    expect(await criarPerfilHttp().obter()).toEqual(CHEIO);
  });

  it('salva o perfil inteiro, em snake_case, com o cargo sem espaços nas pontas', async () => {
    const servidor = servidorFalso({ [SALVAR_PERFIL]: responder(200, naApi(CHEIO)) });
    await criarPerfilHttp().salvar({ ...CHEIO, cargo: '  Analista de dados ' });
    expect(servidor.pedidos.at(-1)).toEqual({
      rota: SALVAR_PERFIL,
      corpo: {
        situacao: ['estudo', 'clt'],
        formacao: 'graduacao',
        areas: ['dados_ia'],
        cargo: 'Analista de dados',
        experiencia: 'de_1_a_3',
        uf: 'BA',
        alvo: 'valor',
        onboarding: 'concluido',
      },
    });
  });

  it('cargo só de espaços vai nulo', async () => {
    const servidor = servidorFalso({ [SALVAR_PERFIL]: responder(200, naApi(CHEIO)) });
    await criarPerfilHttp().salvar({ ...CHEIO, cargo: '   ' });
    expect((servidor.pedidos.at(-1)?.corpo as { cargo: unknown }).cargo).toBeNull();
  });

  it('lê os dados de impacto em camelCase, com o texto da autorização', async () => {
    servidorFalso({ [VER_IMPACTO]: responder(200, impactoNaApi({ cor_raca: 'parda', faixa_idade: 'de_25_a_34' })) });
    const guardado = await criarPerfilHttp().obterImpacto();
    expect(guardado.dados).toEqual({ faixaIdade: 'de_25_a_34', corRaca: 'parda', genero: null });
    expect(guardado.compartilhado).toBe(true);
    expect(guardado.consentimento.versao).toBe('2026-12-03');
  });

  it('compartilha com a versão do consentimento', async () => {
    const servidor = servidorFalso({ [SALVAR_IMPACTO]: responder(200, impactoNaApi({ genero: 'outra' })) });
    await criarPerfilHttp().compartilharImpacto({ faixaIdade: null, corRaca: null, genero: 'outra' }, '2026-12-03');
    expect(servidor.pedidos.at(-1)?.corpo).toEqual({
      faixa_idade: null,
      cor_raca: null,
      genero: 'outra',
      consentimento_versao: '2026-12-03',
    });
  });

  it('409 de consentimento vira ConsentimentoDesatualizado; outro 409 segue ErroApi', async () => {
    servidorFalso({
      [SALVAR_IMPACTO]: responder(409, { detail: 'x', codigo: 'consentimento_desatualizado' }),
    });
    const dados = { faixaIdade: null, corRaca: 'preta' as const, genero: null };
    await expect(criarPerfilHttp().compartilharImpacto(dados, 'velha')).rejects.toBeInstanceOf(ConsentimentoDesatualizado);
    servidorFalso({ [SALVAR_IMPACTO]: responder(409, { detail: 'x' }) });
    await expect(criarPerfilHttp().compartilharImpacto(dados, 'velha')).rejects.toBeInstanceOf(ErroApi);
  });

  it('apaga com DELETE sem corpo', async () => {
    const servidor = servidorFalso({
      'DELETE /v1/perfil': responder(204),
      'DELETE /v1/dados-de-impacto': responder(204),
    });
    await criarPerfilHttp().apagar();
    await criarPerfilHttp().apagarImpacto();
    expect(servidor.pedidos).toEqual([
      { rota: 'DELETE /v1/perfil', corpo: undefined },
      { rota: 'DELETE /v1/dados-de-impacto', corpo: undefined },
    ]);
  });
});
