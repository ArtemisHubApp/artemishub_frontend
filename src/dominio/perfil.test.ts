import { describe, expect, it } from 'vitest';
import { CHEIO } from '../testes/perfil';
import {
  ALVOS,
  dicaDaArea,
  faltam,
  lerPedidoDeAlteracao,
  PERFIL_VAZIO,
  PERGUNTAS,
  primeiraSemResposta,
  respondida,
  rotuloDe,
  sugerirOcupacoes,
  UFS,
} from './perfil';

describe('perfil', () => {
  it('falta tudo num perfil vazio', () => {
    expect(faltam(PERFIL_VAZIO)).toBe(6);
    expect(primeiraSemResposta(PERFIL_VAZIO)).toBe(1);
  });

  it('área conta como respondida só com cargo', () => {
    expect(respondida({ ...PERFIL_VAZIO, cargo: 'Analista de dados' }, 3)).toBe(true);
    expect(respondida({ ...PERFIL_VAZIO, cargo: '   ' }, 3)).toBe(false);
  });

  it('com tudo respondido, não há primeira sem resposta', () => {
    expect(primeiraSemResposta(CHEIO)).toBeNull();
    expect(faltam(CHEIO)).toBe(0);
  });

  it.each([
    ['?pergunta=3&voltar=conta', { pergunta: 3, voltarParaConta: true }],
    ['?pergunta=7', { pergunta: 7, voltarParaConta: false }],
    ['?pergunta=0', { pergunta: null, voltarParaConta: false }],
    ['?pergunta=9', { pergunta: null, voltarParaConta: false }],
    ['?pergunta=1e3', { pergunta: null, voltarParaConta: false }],
    ['?pergunta=abc&voltar=https://x.example.com', { pergunta: null, voltarParaConta: false }],
    ['?pergunta=3&pergunta=4', { pergunta: 3, voltarParaConta: false }],
    ['?pergunta=3&voltar=https://x.example.com', { pergunta: 3, voltarParaConta: false }],
  ])('lê %s', (busca, esperado) => expect(lerPedidoDeAlteracao(busca)).toEqual(esperado));

  it('sugere ocupações sem acento nem caixa', () => {
    expect(sugerirOcupacoes('ANALI')).toContain('Analista de dados');
    expect(sugerirOcupacoes('anali').length).toBeLessThanOrEqual(4);
    expect(sugerirOcupacoes('bio')).toContain('Bióloga');
    expect(sugerirOcupacoes('quimica')).toContain('Engenheira química');
    expect(sugerirOcupacoes('a')).toEqual([]);
    expect(sugerirOcupacoes('analista de dados')).not.toContain('Analista de dados');
    expect(sugerirOcupacoes('x'.repeat(10_000))).toEqual([]);
  });

  it('os textos das perguntas são os do desenho', () => {
    expect(PERGUNTAS[1]?.porque).toBe('Muitos editais de bolsa, estágio e programa exigem um nível de formação.');
    expect(PERGUNTAS.map((p) => p.titulo)).toEqual([
      'O que você está fazendo hoje?',
      'Qual é a sua formação?',
      'Em que parte de STEM você está, ou quer estar?',
      'Há quanto tempo você trabalha na área?',
      'Em que estado você mora?',
      'Qual é o seu alvo agora?',
    ]);
  });

  it('tem 27 estados e fora do Brasil, e os alvos do backend', () => {
    expect(UFS).toHaveLength(28);
    expect(UFS.at(-1)).toEqual({ codigo: 'EX', rotulo: 'Moro fora do Brasil' });
    expect(ALVOS.map((alvo) => alvo.codigo)).toEqual(['oportunidade', 'valor', 'proximo_passo']);
  });

  it('a dica da área muda quando cheia', () => {
    expect(dicaDaArea({ ...PERFIL_VAZIO, areas: ['software', 'dados_ia', 'ciencias'] })).toBe(
      'Até três. Desmarque uma para trocar.',
    );
  });

  it('escreve as respostas para o resumo', () => {
    expect(rotuloDe(CHEIO, 1)).toBe('Estudo, Trabalho com carteira assinada');
    expect(rotuloDe(CHEIO, 3)).toBe('Dados e IA · Analista de dados');
    expect(rotuloDe({ ...CHEIO, areas: [] }, 3)).toBe('Analista de dados');
    expect(rotuloDe(CHEIO, 5)).toBe('Bahia');
    expect(rotuloDe({ ...CHEIO, uf: 'EX' }, 5)).toBe('Fora do Brasil');
    expect(rotuloDe(CHEIO, 6)).toBe('Receber um salário justo');
    expect(rotuloDe(PERFIL_VAZIO, 2)).toBeNull();
  });
});
