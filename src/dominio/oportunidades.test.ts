import { describe, expect, it } from 'vitest';
import {
  consultaDaAcademiaDaUrl,
  consultaDaUrl,
  fechandoEmBreve,
  gratuitoDaConsulta,
  rotuloDoFormato,
  rotuloDoTipo,
  tiposDaAcademia,
  urlDaConsultaDaAcademia,
  local,
  ordenar,
  prazo,
  resumoDosFiltros,
  urlDaConsulta,
  type ConsultaDeVagas,
  type Oportunidade,
} from './oportunidades';

const HOJE = new Date(2026, 11, 4, 15, 30);

function oportunidade(campos: Partial<Oportunidade> = {}): Oportunidade {
  return {
    id: 'o1',
    tipo: 'vaga',
    titulo: 'Analista de dados',
    organizacao: 'Empresa Fictícia A',
    uf: 'BA',
    cidade: 'Salvador',
    modelo: 'hibrido',
    nivel: 'junior',
    afirmativa: true,
    gratuito: true,
    formato: null,
    inscricoesAte: null,
    publicadaEm: null,
    vistaEm: '2026-12-02',
    dataDoEvento: null,
    url: 'https://example.com/vaga',
    fonte: 'página de carreiras',
    cbo: '212405',
    salva: false,
    ...campos,
  };
}

describe('prazo', () => {
  it('em até 7 dias é urgente: fecha hoje, amanhã ou em N dias', () => {
    expect(prazo(oportunidade({ inscricoesAte: '2026-12-04' }), HOJE)).toEqual({ urgente: true, texto: 'Fecha hoje' });
    expect(prazo(oportunidade({ inscricoesAte: '2026-12-05' }), HOJE)).toEqual({
      urgente: true,
      texto: 'Fecha amanhã',
    });
    expect(prazo(oportunidade({ inscricoesAte: '2026-12-07' }), HOJE)).toEqual({
      urgente: true,
      texto: 'Fecha em 3 dias',
    });
    expect(prazo(oportunidade({ inscricoesAte: '2026-12-11' }), HOJE)).toEqual({
      urgente: true,
      texto: 'Fecha em 7 dias',
    });
  });

  it('com a data mais distante, diz até quando, sem urgência', () => {
    expect(prazo(oportunidade({ inscricoesAte: '2026-12-20' }), HOJE)).toEqual({
      urgente: false,
      texto: 'Inscrições até 20 dez',
    });
    expect(prazo(oportunidade({ inscricoesAte: '2027-01-03' }), HOJE).texto).toBe('Inscrições até 3 jan');
  });

  it('sem prazo, diz há quanto tempo foi publicada; sem a data da fonte, usa quando a coleta viu', () => {
    expect(prazo(oportunidade({ publicadaEm: '2026-11-28' }), HOJE)).toEqual({
      urgente: false,
      texto: 'Publicada há 6 dias',
    });
    expect(prazo(oportunidade({ publicadaEm: null, vistaEm: '2026-12-02' }), HOJE).texto).toBe('Publicada há 2 dias');
    expect(prazo(oportunidade({ publicadaEm: '2026-12-03' }), HOJE).texto).toBe('Publicada ontem');
    expect(prazo(oportunidade({ publicadaEm: '2026-12-04' }), HOJE).texto).toBe('Publicada hoje');
  });

  it('com o prazo vencido, diz que as inscrições acabaram', () => {
    expect(prazo(oportunidade({ inscricoesAte: '2026-12-03' }), HOJE)).toEqual({
      urgente: false,
      texto: 'Inscrições encerradas',
    });
  });
});

describe('ordenar', () => {
  const longe = oportunidade({ id: 'longe', inscricoesAte: '2026-12-20', publicadaEm: '2026-12-03' });
  const perto = oportunidade({ id: 'perto', inscricoesAte: '2026-12-07', publicadaEm: '2026-11-20' });
  const semPrazoNova = oportunidade({ id: 'sem-nova', publicadaEm: '2026-12-03' });
  const semPrazoVelha = oportunidade({ id: 'sem-velha', publicadaEm: null, vistaEm: '2026-11-25' });
  const vencida = oportunidade({ id: 'vencida', inscricoesAte: '2026-12-01', publicadaEm: '2026-12-04' });
  const todas = [semPrazoVelha, longe, vencida, semPrazoNova, perto];
  const ids = (lista: Oportunidade[]) => lista.map((o) => o.id);

  it('prazo mais próximo: com prazo primeiro, da mais próxima; depois as sem prazo, das mais recentes', () => {
    expect(ids(ordenar(todas, 'prazo', HOJE))).toEqual(['perto', 'longe', 'sem-nova', 'sem-velha', 'vencida']);
  });

  it('só sem prazo: das mais recentes para as mais antigas', () => {
    expect(ids(ordenar([semPrazoVelha, semPrazoNova], 'prazo', HOJE))).toEqual(['sem-nova', 'sem-velha']);
  });

  it('mais recentes: só pela data de publicação (ou de quando foi vista)', () => {
    expect(ids(ordenar(todas, 'recentes', HOJE))).toEqual(['vencida', 'longe', 'sem-nova', 'sem-velha', 'perto']);
  });

  it('não muda a lista recebida', () => {
    const copia = [...todas];
    ordenar(todas, 'prazo', HOJE);
    expect(todas).toEqual(copia);
  });
});

describe('consulta na URL', () => {
  const cheia: ConsultaDeVagas = {
    busca: 'dados',
    uf: 'BA',
    modelos: ['remoto', 'hibrido'],
    niveis: ['junior'],
    afirmativas: true,
    salvas: true,
    ordem: 'recentes',
  };

  it('vai e volta pela URL', () => {
    const url = urlDaConsulta(cheia);
    expect(url).toBe('busca=dados&uf=BA&modelo=remoto%2Chibrido&nivel=junior&afirmativas=1&salvas=1&ordem=recentes');
    expect(consultaDaUrl(new URLSearchParams(url))).toEqual(cheia);
  });

  it('sem nada na URL, usa os padrões e deixa a URL limpa', () => {
    const vazia = consultaDaUrl(new URLSearchParams());
    expect(vazia).toEqual({ modelos: [], niveis: [], afirmativas: false, salvas: false, ordem: 'prazo' });
    expect(urlDaConsulta(vazia)).toBe('');
  });

  it('ignora valor desconhecido e busca só de espaços', () => {
    const lida = consultaDaUrl(new URLSearchParams('busca=%20%20&uf=XX&modelo=lua,remoto&nivel=chefe&ordem=sorte'));
    expect(lida).toEqual({ modelos: ['remoto'], niveis: [], afirmativas: false, salvas: false, ordem: 'prazo' });
  });
});

describe('textos', () => {
  it('o local junta cidade e estado; sem os dois, Brasil', () => {
    expect(local(oportunidade())).toBe('Salvador, BA');
    expect(local(oportunidade({ cidade: null, uf: null }))).toBe('Brasil');
  });

  it('o resumo diz os filtros ligados, em minúsculas', () => {
    expect(
      resumoDosFiltros({
        modelos: ['remoto'],
        niveis: ['pleno'],
        afirmativas: true,
        salvas: false,
        ordem: 'prazo',
        uf: 'BA',
      }),
    ).toBe('Bahia, afirmativas, remoto, pleno');
    expect(resumoDosFiltros({ modelos: [], niveis: [], afirmativas: false, salvas: true, ordem: 'prazo' })).toBe(
      'salvas',
    );
    expect(resumoDosFiltros({ modelos: [], niveis: [], afirmativas: false, salvas: false, ordem: 'prazo' })).toBe('');
  });
});

describe('Academia', () => {
  it('a consulta vai e volta pela URL; o que é padrão não entra', () => {
    expect(consultaDaAcademiaDaUrl(new URLSearchParams(''))).toEqual({ tipo: 'tudo', precos: [], formatos: [] });
    const consulta = consultaDaAcademiaDaUrl(new URLSearchParams('tipo=evento&preco=gratuito&formato=online,hibrido'));
    expect(consulta).toEqual({ tipo: 'evento', precos: ['gratuito'], formatos: ['online', 'hibrido'] });
    expect(urlDaConsultaDaAcademia(consulta)).toBe('tipo=evento&preco=gratuito&formato=online%2Chibrido');
    expect(urlDaConsultaDaAcademia({ tipo: 'tudo', precos: [], formatos: [] })).toBe('');
    expect(consultaDaAcademiaDaUrl(new URLSearchParams('tipo=vaga&preco=caro&formato=lua'))).toEqual({
      tipo: 'tudo',
      precos: [],
      formatos: [],
    });
  });

  it('"Tudo" e "Salvos" pedem os quatro tipos; um tipo pede só ele', () => {
    expect(tiposDaAcademia('tudo')).toEqual(['curso', 'programa', 'projeto', 'evento']);
    expect(tiposDaAcademia('salvos')).toEqual(['curso', 'programa', 'projeto', 'evento']);
    expect(tiposDaAcademia('curso')).toEqual(['curso']);
  });

  it('o preço vai à API só quando um dos dois está escolhido', () => {
    expect(gratuitoDaConsulta([])).toBeUndefined();
    expect(gratuitoDaConsulta(['gratuito'])).toBe(true);
    expect(gratuitoDaConsulta(['pago'])).toBe(false);
    expect(gratuitoDaConsulta(['gratuito', 'pago'])).toBeUndefined();
  });

  it('fechando: de hoje até 14 dias, do mais próximo ao mais distante', () => {
    const lista = [
      oportunidade({ id: 'quinze', inscricoesAte: '2026-12-19' }),
      oportunidade({ id: 'catorze', inscricoesAte: '2026-12-18' }),
      oportunidade({ id: 'hoje', inscricoesAte: '2026-12-04' }),
      oportunidade({ id: 'ontem', inscricoesAte: '2026-12-03' }),
      oportunidade({ id: 'sem', inscricoesAte: null }),
    ];
    expect(fechandoEmBreve(lista, HOJE).map((o) => o.id)).toEqual(['hoje', 'catorze']);
  });

  it('o tipo e o formato são escritos por extenso', () => {
    expect(rotuloDoTipo('curso')).toBe('Curso');
    expect(rotuloDoTipo('evento')).toBe('Evento');
    expect(rotuloDoFormato('hibrido')).toBe('Híbrido');
  });
});
