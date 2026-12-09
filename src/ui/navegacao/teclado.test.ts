import { describe, expect, it } from 'vitest';
import { ehCampoEditavel, medirTeclado, type MedidaDaTela } from './teclado';

const INTEIRA: MedidaDaTela = { largura: 390, alturaDaJanela: 844, alturaVisual: 844, topoVisual: 0, escala: 1, editando: true };
const REFERENCIA = { largura: 390, altura: 844 };

function com(mudanca: Partial<MedidaDaTela>): MedidaDaTela {
  return { ...INTEIRA, ...mudanca };
}

describe('medirTeclado', () => {
  it('abre quando a janela visual cai 300 px com um campo em edição', () => {
    const teclado = medirTeclado(com({ alturaVisual: 544 }), REFERENCIA);
    expect(teclado.aberto).toBe(true);
    expect(teclado.sobreposicao).toBe(300);
  });

  it('a sobreposição desconta a rolagem da janela visual (iOS desloca o topo)', () => {
    expect(medirTeclado(com({ alturaVisual: 544, topoVisual: 120 }), REFERENCIA).sobreposicao).toBe(180);
  });

  it('a sobreposição nunca é negativa', () => {
    expect(medirTeclado(com({ alturaVisual: 544, topoVisual: 400 }), REFERENCIA).sobreposicao).toBe(0);
  });

  it('sem campo em edição, não há teclado', () => {
    expect(medirTeclado(com({ alturaVisual: 544, editando: false }), REFERENCIA).aberto).toBe(false);
  });

  it('com zoom de pinça, não há teclado', () => {
    expect(medirTeclado(com({ alturaVisual: 422, escala: 2 }), REFERENCIA).aberto).toBe(false);
  });

  it('a barra de endereço encolhendo (menos de 150 px) não é teclado', () => {
    expect(medirTeclado(com({ alturaVisual: 744 }), REFERENCIA).aberto).toBe(false);
  });

  it('a altura voltando fecha o teclado, mesmo com o foco no campo', () => {
    expect(medirTeclado(INTEIRA, REFERENCIA)).toMatchObject({ aberto: false, sobreposicao: 0 });
  });

  it('em navegador que encolhe a página toda, abre pela referência e não sobe o campo', () => {
    const teclado = medirTeclado(com({ alturaDaJanela: 544, alturaVisual: 544 }), REFERENCIA);
    expect(teclado).toMatchObject({ aberto: true, sobreposicao: 0 });
  });

  it('a referência é a maior altura vista na largura', () => {
    expect(medirTeclado(com({ alturaVisual: 900, alturaDaJanela: 900 }), REFERENCIA).referencia).toEqual({ largura: 390, altura: 900 });
    expect(medirTeclado(com({ alturaVisual: 544 }), REFERENCIA).referencia).toEqual(REFERENCIA);
  });

  it('girar o celular (outra largura) recomeça a referência', () => {
    const deitado = com({ largura: 844, alturaDaJanela: 390, alturaVisual: 390 });
    const teclado = medirTeclado(deitado, REFERENCIA);
    expect(teclado.aberto).toBe(false);
    expect(teclado.referencia).toEqual({ largura: 844, altura: 390 });
  });

  it('sem referência, a primeira medida vira a referência', () => {
    expect(medirTeclado(INTEIRA, undefined)).toMatchObject({ aberto: false, referencia: REFERENCIA });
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
