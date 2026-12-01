export interface ParteDoTexto {
  texto: string;
  /** Um endereço https, que pode virar link; o texto é o próprio endereço. */
  link: boolean;
}

const ENDERECO_HTTPS = /(https:\/\/[^\s<>"'`]+)/g;
const PONTUACAO_NO_FIM = /[.,;:!?\]}*_]$/;

/** A pontuação da frase, e o parêntese que não abriu dentro do endereço, não fazem parte dele. */
function semSobra(endereco: string): string {
  let atual = endereco;
  for (;;) {
    const sobraParentese = atual.endsWith(')') && atual.split('(').length < atual.split(')').length;
    if (!sobraParentese && !PONTUACAO_NO_FIM.test(atual)) return atual;
    atual = atual.slice(0, -1);
  }
}

/** Divide o texto em trechos comuns e endereços https; nada mais vira link. */
export function partesDoTexto(texto: string): ParteDoTexto[] {
  const partes: ParteDoTexto[] = [];
  let comum = '';
  texto.split(ENDERECO_HTTPS).forEach((trecho, indice) => {
    // Com o grupo na expressão, os índices ímpares são os endereços.
    const endereco = indice % 2 === 1 ? semSobra(trecho) : '';
    if (!URL.canParse(endereco)) {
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
