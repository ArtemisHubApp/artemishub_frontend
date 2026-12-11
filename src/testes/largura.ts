let larguraAtual = 0;
let sistemaEscuroAtual = false;
const consultas = new Set<ConsultaSimulada>();

const PX_POR_REM = 16;

/**
 * `window.matchMedia` do jsdom não existe; esta simula só o que o app usa: `min-width` em px ou rem e
 * `prefers-color-scheme: dark`.
 */
class ConsultaSimulada extends EventTarget implements MediaQueryList {
  onchange = null;

  constructor(readonly media: string) {
    super();
    consultas.add(this);
  }

  get matches(): boolean {
    if (this.media === '(prefers-color-scheme: dark)') return sistemaEscuroAtual;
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

/** Simula o tema do sistema (claro em todo teste, até mudar) e avisa quem assinou. */
export function definirSistemaEscuro(escuro: boolean): void {
  sistemaEscuroAtual = escuro;
  consultas.forEach((consulta) => consulta.dispatchEvent(new Event('change')));
}

/** Simula a largura da janela e avisa quem assinou as media queries. */
export function definirLargura(largura: number): void {
  larguraAtual = largura;
  window.matchMedia = (consulta) => new ConsultaSimulada(consulta);
  consultas.forEach((consulta) => consulta.dispatchEvent(new Event('change')));
}
