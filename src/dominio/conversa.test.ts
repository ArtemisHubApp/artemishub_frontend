import { describe, expect, it } from 'vitest';
import { ficouSemResposta, juntarSemRepetir, perguntaGravada, podeEnviar, type Mensagem } from './conversa';

const pergunta: Mensagem = { id: 'p1', autora: 'usuaria', texto: 'Está justo?', perguntaId: null };
const resposta: Mensagem = { id: 'r1', autora: 'artemis', texto: 'Depende.', perguntaId: 'p1' };

describe('conversa', () => {
  it('1.000 caracteres vão; 1.001, vazio e só espaços não (emoji conta como um)', () => {
    expect(podeEnviar('a'.repeat(1000))).toBe(true);
    expect(podeEnviar('😀'.repeat(1000))).toBe(true);
    expect(podeEnviar('a'.repeat(1001))).toBe(false);
    expect(podeEnviar('')).toBe(false);
    expect(podeEnviar(' \n ')).toBe(false);
  });

  it('pergunta sem resposta é a que nenhuma resposta aponta', () => {
    expect(ficouSemResposta([pergunta], pergunta)).toBe(true);
    expect(ficouSemResposta([pergunta, resposta], pergunta)).toBe(false);
    expect(ficouSemResposta([pergunta, resposta], resposta)).toBe(false);
  });

  it('a pergunta só conta como gravada se for nova e com o mesmo texto', () => {
    expect(perguntaGravada([pergunta], 'Está justo?', new Set())).toBe(true);
    expect(perguntaGravada([pergunta], 'Está justo?', new Set(['p1']))).toBe(false);
    expect(perguntaGravada([pergunta], 'Outra', new Set())).toBe(false);
    expect(perguntaGravada([resposta], 'Depende.', new Set())).toBe(false);
  });

  it('junta sem repetir pelo id', () => {
    expect(juntarSemRepetir([{ id: 'a' }, { id: 'b' }], [{ id: 'b' }, { id: 'c' }])).toEqual([{ id: 'a' }, { id: 'b' }, { id: 'c' }]);
  });
});
