/**
 * O teclado do celular, medido pela janela visual. O Safari do iOS e o Chrome do Android não encolhem a janela de layout
 * quando ele abre (só a visual): o que é fixo no fundo da página fica atrás dele.
 */

export interface MedidaDaTela {
  largura: number;
  /** `innerHeight`: a janela de layout, onde ficam `fixed` e `sticky`. */
  alturaDaJanela: number;
  alturaVisual: number;
  /** Quanto a janela visual rolou dentro da de layout. */
  topoVisual: number;
  /** Zoom de pinça. */
  escala: number;
  /** Há um campo editável em foco: sem ele, não há teclado na tela. */
  editando: boolean;
}

/** A maior altura visual vista nesta largura: a tela sem teclado. */
export interface Referencia {
  largura: number;
  altura: number;
}

export interface Teclado {
  aberto: boolean;
  /** Quanto do fundo da janela de layout o teclado cobre, em px. */
  sobreposicao: number;
}

export const FECHADO: Teclado = { aberto: false, sobreposicao: 0 };

/** A barra de endereço muda menos que isso; o teclado do celular passa de 200 px. */
const QUEDA_MINIMA = 150;

export function medirTeclado(medida: MedidaDaTela, referencia: Referencia | undefined): Teclado & { referencia: Referencia } {
  const mesmaLargura = referencia?.largura === medida.largura;
  const altura = mesmaLargura ? Math.max(referencia.altura, medida.alturaVisual) : medida.alturaVisual;
  const novaReferencia = { largura: medida.largura, altura };
  const semZoom = Math.abs(medida.escala - 1) < 0.01;
  const aberto = medida.editando && semZoom && altura - medida.alturaVisual > QUEDA_MINIMA;
  if (!aberto) return { ...FECHADO, referencia: novaReferencia };
  const sobreposicao = Math.max(0, Math.round(medida.alturaDaJanela - (medida.topoVisual + medida.alturaVisual)));
  return { aberto, sobreposicao, referencia: novaReferencia };
}

const TIPOS_SEM_TEXTO = new Set(['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'image', 'range', 'color', 'hidden']);

/** Elemento que abre o teclado virtual quando focado. */
export function ehCampoEditavel(elemento: Element | null): boolean {
  if (elemento instanceof HTMLTextAreaElement) return !elemento.readOnly;
  if (elemento instanceof HTMLInputElement) return !elemento.readOnly && !TIPOS_SEM_TEXTO.has(elemento.type);
  return elemento?.closest('[contenteditable]:not([contenteditable="false"])') != null;
}
