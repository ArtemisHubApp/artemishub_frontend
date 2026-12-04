import { describe, expect, it } from 'vitest';
import { TEXTOS_DOS_ALVOS } from './alvos';
import { ETAPAS } from './plano';

describe('textos dos alvos', () => {
  it('títulos do roadmap exatos', () => {
    expect(TEXTOS_DOS_ALVOS.valor.roadmap).toBe('Da pesquisa à negociação');
    expect(TEXTOS_DOS_ALVOS.oportunidade.roadmap).toBe('Do currículo à candidatura');
    expect(TEXTOS_DOS_ALVOS.proximo_passo.roadmap).toBe('Da ideia ao primeiro passo');
  });

  it('três etapas por alvo, uma por código de ETAPAS', () => {
    for (const [alvo, texto] of Object.entries(TEXTOS_DOS_ALVOS)) {
      expect(texto.etapas).toHaveLength(ETAPAS[alvo as keyof typeof ETAPAS].length);
    }
  });

  it('as etapas do valor, com ação e destino do quadro', () => {
    expect(TEXTOS_DOS_ALVOS.valor.etapas.map((e) => [e.titulo, e.acao, e.destino])).toEqual([
      ['Ver sua faixa salarial', 'Ver minha faixa', '/mercado'],
      ['Juntar seus argumentos', 'Juntar argumentos', '/oraculo'],
      ['Treinar a negociação', 'Treinar a conversa', '/oraculo'],
    ]);
  });

  it('nenhuma descrição cita cargo nem estado da usuária', () => {
    for (const texto of Object.values(TEXTOS_DOS_ALVOS)) {
      for (const etapa of texto.etapas) expect(etapa.descricao).not.toMatch(/Bahia|Analista/);
    }
  });

  it('sobretítulo do bloco escuro: Salários & Mercado no valor, Oráculo de Carreira nos outros', () => {
    expect(TEXTOS_DOS_ALVOS.valor.dica.secao).toBe('Salários & Mercado');
    expect(TEXTOS_DOS_ALVOS.oportunidade.dica.secao).toBe('Oráculo de Carreira');
    expect(TEXTOS_DOS_ALVOS.proximo_passo.dica.secao).toBe('Oráculo de Carreira');
  });

  it('Rede: tema, título, link e convite por alvo; o convite nunca diz que a Rede está vazia', () => {
    const rede = (a: keyof typeof TEXTOS_DOS_ALVOS) => TEXTOS_DOS_ALVOS[a].rede;
    expect([rede('valor').tema, rede('valor').titulo, rede('valor').link]).toEqual([
      'carreira',
      'Quem já negociou',
      'Ler na Rede Artemis',
    ]);
    expect([rede('oportunidade').tema, rede('oportunidade').titulo, rede('oportunidade').link]).toEqual([
      'mentoria',
      'Quem já achou uma bolsa',
      'Ler na Rede Artemis',
    ]);
    expect([rede('proximo_passo').tema, rede('proximo_passo').titulo, rede('proximo_passo').link]).toEqual([
      'trocas',
      'Quem já mudou de área',
      'Ver as respostas na Rede',
    ]);
    for (const texto of Object.values(TEXTOS_DOS_ALVOS)) expect(texto.rede.convite).not.toMatch(/vazi|nenhuma/i);
  });
});
