import { describe, expect, it } from 'vitest';
import { DESTAQUES } from './destaques';

describe('DESTAQUES', () => {
  it('são quatro, na ordem aprovada, com os textos do computador e os curtos do celular', () => {
    expect(
      DESTAQUES.map(({ chave, secao, titulo, texto, textoCurto }) => [chave, secao, titulo, texto, textoCurto]),
    ).toEqual([
      [
        'salarios',
        'Salários & Mercado',
        'Saiba quanto o mercado paga',
        'Sua faixa salarial por cargo e estado, com dados oficiais da RAIS.',
        'Sua faixa por cargo e estado, com dados oficiais da RAIS.',
      ],
      [
        'oraculo',
        'Oráculo de Carreira',
        'Respostas que mostram a fonte',
        'Pergunte sobre carreira, direitos e negociação. Cada resposta diz de onde veio.',
        'Carreira, direitos e negociação, sempre dizendo de onde veio.',
      ],
      [
        'rede',
        'Rede Artemis',
        'Mulheres de STEM trocando o que funciona',
        'Conte o que deu certo, pergunte o que ainda não sabe e ajude outra mulher a avançar.',
        'Conte, pergunte e ajude outra mulher a avançar.',
      ],
      [
        'dados',
        'Seus dados',
        'Você decide o que fica',
        'A Artemis guarda só o que você confere, e você apaga quando quiser.',
        'A Artemis guarda só o que você confere.',
      ],
    ]);
  });
});
