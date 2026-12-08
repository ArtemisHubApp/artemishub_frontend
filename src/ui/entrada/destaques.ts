export type ChaveDoDestaque = 'salarios' | 'oraculo' | 'rede' | 'dados';

export interface Destaque {
  chave: ChaveDoDestaque;
  secao: string;
  titulo: string;
  texto: string;
  /** Versão do celular. */
  textoCurto: string;
}

/** O que a Artemis faz, na ordem em que aparece no carrossel de Entrar. */
export const DESTAQUES: readonly Destaque[] = [
  {
    chave: 'salarios',
    secao: 'Salários & Mercado',
    titulo: 'Saiba quanto o mercado paga',
    texto: 'Sua faixa salarial por cargo e estado, com dados oficiais da RAIS.',
    textoCurto: 'Sua faixa por cargo e estado, com dados oficiais da RAIS.',
  },
  {
    chave: 'oraculo',
    secao: 'Oráculo de Carreira',
    titulo: 'Respostas que mostram a fonte',
    texto: 'Pergunte sobre carreira, direitos e negociação. Cada resposta diz de onde veio.',
    textoCurto: 'Carreira, direitos e negociação, sempre dizendo de onde veio.',
  },
  {
    chave: 'rede',
    secao: 'Rede Artemis',
    titulo: 'Mulheres de STEM trocando o que funciona',
    texto: 'Conte o que deu certo, pergunte o que ainda não sabe e ajude outra mulher a avançar.',
    textoCurto: 'Conte, pergunte e ajude outra mulher a avançar.',
  },
  {
    chave: 'dados',
    secao: 'Seus dados',
    titulo: 'Você decide o que fica',
    texto: 'A Artemis guarda só o que você confere, e você apaga quando quiser.',
    textoCurto: 'A Artemis guarda só o que você confere.',
  },
];
