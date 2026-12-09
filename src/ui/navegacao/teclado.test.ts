import { describe, expect, it } from 'vitest';
import { ehCampoEditavel, FECHADO, medirTeclado, type EstadoDoTeclado, type MedidaDaTela } from './teclado';

const INTEIRA: MedidaDaTela = { largura: 390, alturaDaJanela: 844, alturaVisual: 844, topoVisual: 0, escala: 1, editando: true };
const REFERENCIA = { largura: 390, altura: 844 };
const FECHADO_ANTES: EstadoDoTeclado = { ...FECHADO, referencia: REFERENCIA };
const ABERTO_ANTES: EstadoDoTeclado = { aberto: true, sobreposicao: 300, referencia: REFERENCIA };

function com(mudanca: Partial<MedidaDaTela>): MedidaDaTela {
  return { ...INTEIRA, ...mudanca };
}

describe('medirTeclado', () => {
  it('abre quando a janela visual cai 300 px com um campo em edição', () => {
    const teclado = medirTeclado(com({ alturaVisual: 544 }), FECHADO_ANTES);
    expect(teclado.aberto).toBe(true);
    expect(teclado.sobreposicao).toBe(300);
  });

  it('a sobreposição desconta a rolagem da janela visual (iOS desloca o topo)', () => {
    expect(medirTeclado(com({ alturaVisual: 544, topoVisual: 120 }), FECHADO_ANTES).sobreposicao).toBe(180);
  });

  it('a sobreposição nunca é negativa', () => {
    expect(medirTeclado(com({ alturaVisual: 544, topoVisual: 400 }), FECHADO_ANTES).sobreposicao).toBe(0);
  });

  it('sem campo em edição, a janela encolhida não abre o teclado', () => {
    expect(medirTeclado(com({ alturaVisual: 544, editando: false }), FECHADO_ANTES).aberto).toBe(false);
  });

  it('ao sair do campo, continua aberto até a janela visual voltar (o teclado ainda desce)', () => {
    const descendo = medirTeclado(com({ alturaVisual: 544, editando: false }), ABERTO_ANTES);
    expect(descendo.aberto).toBe(true);
    expect(medirTeclado(com({ editando: false }), descendo).aberto).toBe(false);
  });

  it('com zoom de pinça, não há teclado', () => {
    expect(medirTeclado(com({ alturaVisual: 422, escala: 2 }), FECHADO_ANTES).aberto).toBe(false);
    expect(medirTeclado(com({ alturaVisual: 422, escala: 2, editando: false }), ABERTO_ANTES).aberto).toBe(false);
  });

  it('a barra de endereço encolhendo (menos de 150 px) não é teclado', () => {
    expect(medirTeclado(com({ alturaVisual: 744 }), FECHADO_ANTES).aberto).toBe(false);
  });

  it('a altura voltando fecha o teclado, mesmo com o foco no campo', () => {
    expect(medirTeclado(INTEIRA, ABERTO_ANTES)).toMatchObject({ aberto: false, sobreposicao: 0 });
  });

  it('em navegador que encolhe a página toda, abre pela referência e não sobe o campo', () => {
    const teclado = medirTeclado(com({ alturaDaJanela: 544, alturaVisual: 544 }), FECHADO_ANTES);
    expect(teclado).toMatchObject({ aberto: true, sobreposicao: 0 });
  });

  it('a referência só cresce na mesma largura: o teclado aberto não a baixa', () => {
    expect(medirTeclado(com({ alturaVisual: 900, alturaDaJanela: 900 }), FECHADO_ANTES).referencia).toEqual({ largura: 390, altura: 900 });
    expect(medirTeclado(com({ alturaVisual: 544 }), FECHADO_ANTES).referencia).toEqual(REFERENCIA);
  });

  it('sem medida anterior, a referência parte da janela de layout, mesmo com o teclado já aberto', () => {
    const teclado = medirTeclado(com({ alturaVisual: 544, topoVisual: 120 }), undefined);
    expect(teclado).toMatchObject({ aberto: true, sobreposicao: 180, referencia: REFERENCIA });
  });

  it('girar o celular sem teclado recomeça a referência', () => {
    const teclado = medirTeclado(com({ largura: 844, alturaDaJanela: 390, alturaVisual: 390 }), FECHADO_ANTES);
    expect(teclado).toMatchObject({ aberto: false, referencia: { largura: 844, altura: 390 } });
  });

  it('girar o celular com o teclado aberto continua aberto', () => {
    const deitado = com({ largura: 844, alturaDaJanela: 390, alturaVisual: 170 });
    expect(medirTeclado(deitado, ABERTO_ANTES)).toMatchObject({ aberto: true, sobreposicao: 220, referencia: { largura: 844, altura: 390 } });
  });
});

describe('ehCampoEditavel', () => {
  function elemento(html: string): Element {
    const caixa = document.createElement('div');
    caixa.innerHTML = html;
    return caixa.firstElementChild as Element;
  }

  it.each(['<textarea></textarea>', '<input>', '<input type="email">', '<input type="search">', '<div contenteditable="true"></div>'])(
    'aceita %s',
    (html) => expect(ehCampoEditavel(elemento(html))).toBe(true),
  );

  it.each(['<input type="checkbox">', '<button>Enviar</button>', '<input type="radio">', '<textarea readonly></textarea>'])(
    'recusa %s',
    (html) => expect(ehCampoEditavel(elemento(html))).toBe(false),
  );

  it('recusa nada focado', () => expect(ehCampoEditavel(null)).toBe(false));
});
