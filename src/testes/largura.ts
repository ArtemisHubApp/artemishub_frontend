let larguraAtual = 0;
const consultas = new Set<ConsultaSimulada>();

const PX_POR_REM = 16;

/** `window.matchMedia` do jsdom não existe; esta simula só `min-width` em px ou rem, que é o que o app usa. */
class ConsultaSimulada extends EventTarget implements MediaQueryList {
  onchange = null;

  constructor(readonly media: string) {
    super();
    consultas.add(this);
  }

  get matches(): boolean {
    const minimo = /min-width:\s*([\d.]+)(px|rem)/.exec(this.media);
    if (!minimo) throw new Error(`Consulta não simulada: ${this.media}`);
    const emPx = Number(minimo[1]) * (minimo[2] === 'rem' ? PX_POR_REM : 1);
    return larguraAtual >= emPx;
  }

  addListener(): void {
    throw new Error('Use addEventListener.');
  }

  removeListener(): void {
    throw new Error('Use removeEventListener.');
  }
}

/** Simula a largura da janela e avisa quem assinou as media queries. */
export function definirLargura(largura: number): void {
  larguraAtual = largura;
  window.matchMedia = (consulta) => new ConsultaSimulada(consulta);
  consultas.forEach((consulta) => consulta.dispatchEvent(new Event('change')));
}
