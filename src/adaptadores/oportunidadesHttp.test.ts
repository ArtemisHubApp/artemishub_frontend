import { describe, expect, it } from 'vitest';
import { COM_DATA, pagina, salvar, SEM_PRAZO, tirarDasSalvas, URGENTE } from '../testes/oportunidades';
import { responder, servidorFalso } from '../testes/servidorFalso';
import { criarOportunidadesHttp } from './oportunidadesHttp';

describe('Oportunidades por HTTP', () => {
  it('lista e traduz os campos da API', async () => {
    servidorFalso({ 'GET /v1/oportunidades?ordem=prazo': responder(200, pagina([URGENTE, SEM_PRAZO], 'c2', 9)) });
    const { oportunidades, proximo, total } = await criarOportunidadesHttp().listar({ ordem: 'prazo' });
    expect(proximo).toBe('c2');
    expect(total).toBe(9);
    expect(oportunidades[0]).toEqual({
      id: 'v1',
      tipo: 'vaga',
      titulo: 'Analista de dados júnior',
      organizacao: 'Empresa Fictícia A',
      uf: 'BA',
      cidade: 'Salvador',
      modelo: 'hibrido',
      nivel: 'junior',
      afirmativa: true,
      gratuito: true,
      formato: 'presencial',
      inscricoesAte: '2026-12-07',
      publicadaEm: '2026-12-01',
      vistaEm: '2026-12-02',
      dataDoEvento: null,
      url: 'https://example.com/vagas/v1',
      fonte: 'página de carreiras fictícia',
      cbo: '212405',
      salva: false,
    });
    expect(oportunidades[1]).toMatchObject({ uf: null, inscricoesAte: null, publicadaEm: null, vistaEm: '2026-11-28' });
  });

  it('filtros, repetidos quando são vários, e o cursor na consulta', async () => {
    const consulta =
      'GET /v1/oportunidades?tipo=vaga&busca=dados&uf=BA&modelo=remoto&modelo=hibrido&nivel=pleno&afirmativa=true&salvas=true&ordem=recentes&cursor=c2';
    const servidor = servidorFalso({ [consulta]: responder(200, pagina([COM_DATA])) });
    await criarOportunidadesHttp().listar(
      {
        tipos: ['vaga'],
        busca: 'dados',
        uf: 'BA',
        modelos: ['remoto', 'hibrido'],
        niveis: ['pleno'],
        afirmativa: true,
        salvas: true,
        ordem: 'recentes',
      },
      'c2',
    );
    expect(servidor.quantos(consulta)).toBe(1);
  });

  it('gratuito vai como true ou false só quando escolhido, e o formato se repete', async () => {
    const gratis =
      'GET /v1/oportunidades?tipo=curso&tipo=evento&gratuito=true&formato=online&formato=hibrido&ordem=prazo';
    const pagos = 'GET /v1/oportunidades?tipo=curso&gratuito=false&ordem=prazo';
    const servidor = servidorFalso({ [gratis]: responder(200, pagina([])), [pagos]: responder(200, pagina([])) });
    await criarOportunidadesHttp().listar({
      tipos: ['curso', 'evento'],
      gratuito: true,
      formatos: ['online', 'hibrido'],
      afirmativa: false,
      ordem: 'prazo',
    });
    await criarOportunidadesHttp().listar({ tipos: ['curso'], gratuito: false, ordem: 'prazo' });
    expect(servidor.quantos(gratis)).toBe(1);
    expect(servidor.quantos(pagos)).toBe(1);
  });

  it('salvar é PUT e tirar das salvas é DELETE', async () => {
    const servidor = servidorFalso({ [salvar('v1')]: responder(204), [tirarDasSalvas('v1')]: responder(204) });
    await criarOportunidadesHttp().salvar('v1', true);
    await criarOportunidadesHttp().salvar('v1', false);
    expect(servidor.quantos(salvar('v1'))).toBe(1);
    expect(servidor.quantos(tirarDasSalvas('v1'))).toBe(1);
  });
});
