const COMECA_COM_LETRA_OU_NUMERO = /^[\p{L}\p{N}]/u;
const caracteres = new Intl.Segmenter('pt-BR', { granularity: 'grapheme' });

/** O primeiro caractere como se vê: acento composto e emoji de várias partes contam como um. */
function primeiroCaractere(palavra: string): string {
  const [primeiro] = caracteres.segment(palavra);
  return primeiro?.segment ?? '';
}

/** Iniciais para o avatar: da primeira e da última palavra, preferindo as que começam com letra. */
export function iniciais(nome: string): string {
  const palavras = nome.trim().split(/\s+/).filter(Boolean);
  const comLetra = palavras.filter((palavra) => COMECA_COM_LETRA_OU_NUMERO.test(palavra));
  const uteis = comLetra.length > 0 ? comLetra : palavras.slice(0, 1);
  const pontas = uteis.filter((_, posicao) => posicao === 0 || posicao === uteis.length - 1);
  return pontas.map(primeiroCaractere).join('').toLocaleUpperCase('pt-BR');
}
