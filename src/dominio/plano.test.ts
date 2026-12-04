import { describe, expect, it } from 'vitest';
import { aoAbrir, aoAlternar, contagem, estadosDoAlvo, etapaAtual, ETAPAS, type EstadoDaEtapa } from './plano';

describe('plano', () => {
  it('ETAPAS: três etapas por alvo, nos códigos do backend', () => {
    expect(ETAPAS.valor).toEqual(['faixa', 'argumentos', 'treino']);
    expect(ETAPAS.oportunidade).toEqual(['curriculo', 'bolsas', 'candidatura']);
    expect(ETAPAS.proximo_passo).toEqual(['destino', 'caminhos', 'primeiro_passo']);
  });

  it('estadosDoAlvo completa os ausentes com nao_iniciada e ignora outro alvo', () => {
    const guardadas = [
      { alvo: 'valor', etapa: 'argumentos', estado: 'concluida' },
      { alvo: 'oportunidade', etapa: 'curriculo', estado: 'concluida' },
    ] as const;
    expect(estadosDoAlvo('valor', [...guardadas])).toEqual(['nao_iniciada', 'concluida', 'nao_iniciada']);
  });

  it('etapaAtual é a primeira não concluída, ou null com as três feitas', () => {
    expect(etapaAtual(['concluida', 'em_andamento', 'nao_iniciada'])).toBe(1);
    expect(etapaAtual(['em_andamento', 'concluida', 'concluida'])).toBe(0);
    expect(etapaAtual(['concluida', 'concluida', 'concluida'])).toBeNull();
  });

  it('contagem diz quantas etapas estão feitas e "Tudo feito" com as três', () => {
    expect(contagem(['nao_iniciada', 'nao_iniciada', 'nao_iniciada'])).toBe('0 de 3 etapas feitas');
    expect(contagem(['concluida', 'em_andamento', 'nao_iniciada'])).toBe('1 de 3 etapas feitas');
    expect(contagem(['concluida', 'concluida', 'concluida'])).toBe('Tudo feito');
  });

  it.each<[EstadoDaEtapa, EstadoDaEtapa]>([
    ['nao_iniciada', 'em_andamento'],
    ['em_andamento', 'em_andamento'],
    ['concluida', 'concluida'],
  ])('aoAbrir(%s) → %s', (antes, depois) => {
    expect(aoAbrir(antes)).toBe(depois);
  });

  it.each<[EstadoDaEtapa, EstadoDaEtapa]>([
    ['nao_iniciada', 'concluida'],
    ['em_andamento', 'concluida'],
    ['concluida', 'em_andamento'],
  ])('aoAlternar(%s) → %s', (antes, depois) => {
    expect(aoAlternar(antes)).toBe(depois);
  });
});
