import { trechosDaLinha, type Trecho } from './trechos';

export type { Trecho };

/**
 * O pouco de Markdown que a Artemis escreve. Não há HTML, imagem, tabela, código nem lista dentro de
 * lista: o que não está aqui continua como texto.
 */
export type Bloco =
  | { tipo: 'paragrafo'; trechos: Trecho[] }
  | { tipo: 'titulo'; trechos: Trecho[] }
  | { tipo: 'lista'; ordenada: boolean; itens: Item[] };

export interface Item {
  /** Só na lista numerada, como foi escrito: pode ser o número de um artigo ou inciso. */
  numero?: number;
  trechos: Trecho[];
}

const TITULO = /^ {0,3}#{1,6}[ \t]+(\S.*)$/;
const ITEM = /^[ \t]*(?:[-*+]|(\d{1,9})[.)])[ \t]+(\S.*)$/;
const RECUADA = /^[ \t]/;

function continuar(trechos: Trecho[], linha: string): void {
  trechos.push({ tipo: 'texto', texto: '\n' });
  for (const trecho of trechosDaLinha(linha)) trechos.push(trecho);
}

export function blocosDoMarkdown(texto: string): Bloco[] {
  const blocos: Bloco[] = [];
  let aberto: Bloco | undefined;
  let depoisDeVazia = false;
  const abrir = (bloco: Bloco) => {
    blocos.push(bloco);
    aberto = bloco;
  };

  for (const linha of texto.split(/\r?\n/)) {
    if (!linha.trim()) {
      depoisDeVazia = true;
      continue;
    }
    const titulo = TITULO.exec(linha);
    const item = ITEM.exec(linha);
    const emParagrafo = aberto?.tipo === 'paragrafo' && !depoisDeVazia;
    // Como no CommonMark, só o "1." interrompe um parágrafo: "1990. Depois..." continua sendo frase.
    const novoItem = item && !(emParagrafo && item[1] !== undefined && Number(item[1]) !== 1);

    if (titulo) {
      blocos.push({ tipo: 'titulo', trechos: trechosDaLinha(titulo[1] ?? '') });
      aberto = undefined; // A linha seguinte começa outro bloco.
    } else if (novoItem) {
      const [, numero, conteudo = ''] = item;
      const ordenada = numero !== undefined;
      const novo = { numero: ordenada ? Number(numero) : undefined, trechos: trechosDaLinha(conteudo) };
      if (aberto?.tipo === 'lista' && aberto.ordenada === ordenada) aberto.itens.push(novo);
      else abrir({ tipo: 'lista', ordenada, itens: [novo] });
    } else if (aberto?.tipo === 'lista' && RECUADA.test(linha)) {
      continuar(aberto.itens.at(-1)?.trechos ?? [], linha.trimStart());
    } else if (emParagrafo && aberto?.tipo === 'paragrafo') {
      continuar(aberto.trechos, linha);
    } else {
      abrir({ tipo: 'paragrafo', trechos: trechosDaLinha(linha) });
    }
    depoisDeVazia = false;
  }
  return blocos;
}
