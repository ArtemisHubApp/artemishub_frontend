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

export interface EstadoDoTeclado extends Teclado {
  referencia: Referencia;
}

export const FECHADO: Teclado = { aberto: false, sobreposicao: 0 };

/** A barra de endereço muda menos que isso; o teclado do celular passa de 200 px. */
const QUEDA_MINIMA = 150;

/**
 * Aberto: zoom 1 e a janela visual mais de 150 px abaixo da referência, com um campo em edição ou já aberto antes (ao sair
 * do campo, o teclado ainda desce por uns 250 ms). A referência só cresce na mesma largura; sem medida anterior ou com
 * outra largura, parte da janela de layout, que o teclado não encolhe no iOS nem no Chrome do Android.
 */
export function medirTeclado(medida: MedidaDaTela, antes: EstadoDoTeclado | undefined): EstadoDoTeclado {
  const mesmaLargura = antes?.referencia.largura === medida.largura;
  const altura = Math.max(mesmaLargura ? antes.referencia.altura : medida.alturaDaJanela, medida.alturaVisual);
  const referencia = { largura: medida.largura, altura };
  const semZoom = Math.abs(medida.escala - 1) < 0.01;
  const encolhida = altura - medida.alturaVisual > QUEDA_MINIMA;
  const aberto = semZoom && encolhida && (medida.editando || antes?.aberto === true);
  if (!aberto) return { ...FECHADO, referencia };
  const sobreposicao = Math.max(0, Math.round(medida.alturaDaJanela - (medida.topoVisual + medida.alturaVisual)));
  return { aberto, sobreposicao, referencia };
}

const TIPOS_SEM_TEXTO = new Set(['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'image', 'range', 'color', 'hidden']);

/** Elemento que abre o teclado virtual quando focado. */
export function ehCampoEditavel(elemento: Element | null): boolean {
  if (elemento instanceof HTMLTextAreaElement) return !elemento.readOnly;
  if (elemento instanceof HTMLInputElement) return !elemento.readOnly && !TIPOS_SEM_TEXTO.has(elemento.type);
  return elemento?.closest('[contenteditable]:not([contenteditable="false"])') != null;
}
