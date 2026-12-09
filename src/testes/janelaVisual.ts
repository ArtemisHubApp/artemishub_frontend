/** `window.visualViewport` do jsdom não existe; esta simula o que o teclado do celular muda nela. */
export class JanelaVisualSimulada extends EventTarget {
  offsetLeft = 0;
  offsetTop = 0;
  pageLeft = 0;
  pageTop = 0;
  scale = 1;
  onresize = null;
  onscroll = null;
  onscrollend = null;

  constructor(
    public width: number,
    public height: number,
  ) {
    super();
  }

  /** Muda a altura e o topo visíveis e avisa, como o navegador faz ao abrir ou fechar o teclado. */
  mudar(altura: number, topo = 0): void {
    this.height = altura;
    this.offsetTop = topo;
    this.dispatchEvent(new Event('resize'));
  }
}

/** Instala uma janela visual do tamanho da janela de layout; devolve a função que a remove. */
export function simularJanelaVisual(largura: number, altura: number): { janela: JanelaVisualSimulada; remover: () => void } {
  const janela = new JanelaVisualSimulada(largura, altura);
  Object.defineProperty(window, 'visualViewport', { value: janela, configurable: true });
  Object.defineProperty(window, 'innerHeight', { value: altura, configurable: true });
  return { janela, remover: () => Object.defineProperty(window, 'visualViewport', { value: null, configurable: true }) };
}
