export interface ParteDoTexto {
  texto: string;
  /** Um endereço https, que pode virar link; o texto é o próprio endereço. */
  link: boolean;
}

// Só espaço separa: um caractere invisível fica no endereço, que então é recusado inteiro em vez de cortado.
const ENDERECO_HTTPS = /(https:\/\/[^\t\n\v\f\r\p{Z}<>"'`]+)/gu;
const INVISIVEL = /[\p{Cc}\p{Cf}]/u;
const PONTUACAO_NO_FIM = /[.,;:!?\]}*_]/;

/** A pontuação da frase, e o parêntese que não abriu dentro do endereço, não fazem parte dele. */
function semSobra(endereco: string): string {
  // Conta os parênteses uma vez só: recontar a cada corte travaria a tela num endereço longo.
  let sobrando = endereco.split(')').length - endereco.split('(').length;
  let fim = endereco.length;
  for (; fim > 0; fim -= 1) {
    const ultimo = endereco.charAt(fim - 1);
    if (ultimo === ')' && sobrando > 0) sobrando -= 1;
    else if (!PONTUACAO_NO_FIM.test(ultimo)) break;
  }
  return endereco.slice(0, fim);
}

/**
 * A regra de todo link, com nome ou solto: https, sem usuário nem senha (`https://www.gov.br@outro` leva a
 * "outro") e sem caractere de controle ou invisível. Devolve o endereço lido, ou nada se não pode virar link.
 */
export function urlSegura(endereco: string): URL | undefined {
  if (INVISIVEL.test(endereco) || !URL.canParse(endereco)) return undefined;
  const url = new URL(endereco);
  return url.protocol === 'https:' && !url.username && !url.password ? url : undefined;
}

/** Divide o texto em trechos comuns e endereços https; nada mais vira link. */
export function partesDoTexto(texto: string): ParteDoTexto[] {
  const partes: ParteDoTexto[] = [];
  let comum = '';
  texto.split(ENDERECO_HTTPS).forEach((trecho, indice) => {
    // Com o grupo na expressão, os índices ímpares são os endereços.
    const endereco = indice % 2 === 1 ? semSobra(trecho) : '';
    if (!urlSegura(endereco)) {
      comum += trecho;
      return;
    }
    if (comum) partes.push({ texto: comum, link: false });
    partes.push({ texto: endereco, link: true });
    comum = trecho.slice(endereco.length);
  });
  if (comum) partes.push({ texto: comum, link: false });
  return partes;
}
