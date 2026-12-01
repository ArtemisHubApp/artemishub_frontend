import { partesDoTexto } from './links';
import { julgarLink } from './nomeDoLink';

/** O que há dentro de uma linha: texto, ênfase e link. */
export type Trecho =
  | { tipo: 'texto'; texto: string }
  | { tipo: 'negrito' | 'italico'; trechos: Trecho[] }
  /** `dominio` acompanha o nome, para ela ver aonde o link leva; sem ele, o texto é o próprio endereço. */
  | { tipo: 'link'; endereco: string; trechos: Trecho[]; dominio?: string };

interface Marca {
  tipo: 'marca';
  marca: string;
  abre: boolean;
  fecha: boolean;
  /** Só a marca que achou o par vira ênfase; as outras continuam como texto. */
  papel?: 'abre' | 'fecha';
}

type Peca = Marca | Extract<Trecho, { tipo: 'texto' | 'link' }>;

// As alternativas não se sobrepõem, para uma linha enorme não travar a tela.
const LINK_COM_NOME = /(!?)\[([^[\]\n]+)\]\((https:\/\/[^\s()<>]*(?:\([^\s()<>]*\)[^\s()<>]*)*)\)/g;
const MARCAS = /\*+|_+/g;
const ESPACO = /^\s?$/;
const PONTUACAO = /^[\p{P}\p{S}]$/u;

const comoTexto = (texto: string): Peca => ({ tipo: 'texto', texto });
const linkDoEndereco = (endereco: string): Peca => ({ tipo: 'link', endereco, trechos: [{ tipo: 'texto', texto: endereco }] });

/** As regras de abrir e fechar do CommonMark; `*` e `_` sozinhos não valem no meio de uma palavra. */
function marcasDaSequencia(sequencia: string, antes: string, depois: string): Peca[] {
  if (sequencia.length > 3) return [comoTexto(sequencia)];
  const aEsquerda = !ESPACO.test(depois) && (!PONTUACAO.test(depois) || ESPACO.test(antes) || PONTUACAO.test(antes));
  const aDireita = !ESPACO.test(antes) && (!PONTUACAO.test(antes) || ESPACO.test(depois) || PONTUACAO.test(depois));
  const noMeio = sequencia.startsWith('_') || sequencia.length === 1;
  const abre = aEsquerda && (!noMeio || !aDireita || PONTUACAO.test(antes));
  const fecha = aDireita && (!noMeio || !aEsquerda || PONTUACAO.test(depois));
  const um = sequencia.charAt(0);
  // Três marcas são negrito e itálico juntos: fecham na ordem inversa da que abriram.
  const separadas = sequencia.length < 3 ? [sequencia] : fecha ? [um, um + um] : [um + um, um];
  return separadas.map((marca) => ({ tipo: 'marca', marca, abre, fecha }));
}

function pecasSemLink(linha: string, inicio: number, fim: number): Peca[] {
  const pecas: Peca[] = [];
  let lido = inicio;
  for (const achado of linha.slice(inicio, fim).matchAll(MARCAS)) {
    const onde = inicio + achado.index;
    const depois = onde + achado[0].length;
    pecas.push(comoTexto(linha.slice(lido, onde)));
    for (const peca of marcasDaSequencia(achado[0], linha.charAt(onde - 1), linha.charAt(depois))) pecas.push(peca);
    lido = depois;
  }
  pecas.push(comoTexto(linha.slice(lido, fim)));
  return pecas;
}

/** Os endereços https soltos são separados antes, para `_` e `*` dentro deles não virarem ênfase. */
function pecasComEnderecos(linha: string, inicio: number, fim: number): Peca[] {
  const pecas: Peca[] = [];
  let onde = inicio;
  for (const { texto, link } of partesDoTexto(linha.slice(inicio, fim))) {
    const depois = onde + texto.length;
    if (link) pecas.push(linkDoEndereco(texto));
    else for (const peca of pecasSemLink(linha, onde, depois)) pecas.push(peca);
    onde = depois;
  }
  return pecas;
}

function pecasDaLinha(linha: string): Peca[] {
  const pecas: Peca[] = [];
  const juntar = (novas: Peca[]) => {
    for (const peca of novas) pecas.push(peca);
  };
  let lido = 0;
  for (const achado of linha.matchAll(LINK_COM_NOME)) {
    const [inteiro, imagem, nome = '', endereco = ''] = achado;
    // Imagem não é carregada nem vira link: fica como foi escrita.
    const veredito = imagem ? ({ tipo: 'literal' } as const) : julgarLink(nome, endereco);
    // A citação não é consumida: segue com o texto em volta, onde o endereço é achado sozinho.
    if (veredito.tipo === 'citacao') continue;
    juntar(pecasComEnderecos(linha, lido, achado.index));
    lido = achado.index + inteiro.length;
    if (veredito.tipo === 'literal') pecas.push(comoTexto(inteiro));
    else if (veredito.tipo === 'endereco') pecas.push(linkDoEndereco(endereco));
    else {
      const trechos = arvore(pecasSemLink(nome, 0, nome.length));
      pecas.push({ tipo: 'link', endereco, trechos, dominio: veredito.dominio });
    }
  }
  juntar(pecasComEnderecos(linha, lido, linha.length));
  return pecas;
}

/** Há no máximo uma marca aberta de cada tipo: o aninhamento não cresce com o tamanho do texto. */
function parear(pecas: Peca[]): void {
  const abertas: Marca[] = [];
  for (const peca of pecas) {
    if (peca.tipo !== 'marca') continue;
    const onde = abertas.findIndex((aberta) => aberta.marca === peca.marca);
    const abertura = abertas[onde];
    if (abertura && peca.fecha) {
      abertura.papel = 'abre';
      peca.papel = 'fecha';
      abertas.length = onde;
    } else if (peca.abre) {
      if (abertura) abertas.splice(onde, 1);
      abertas.push(peca);
    }
  }
}

function arvore(pecas: Peca[]): Trecho[] {
  parear(pecas);
  const raiz: Trecho[] = [];
  const acima: Trecho[][] = [];
  let atual = raiz;
  for (const peca of pecas) {
    if (peca.tipo === 'link') {
      atual.push(peca);
    } else if (peca.tipo === 'marca' && peca.papel === 'abre') {
      const dentro: Trecho[] = [];
      atual.push({ tipo: peca.marca.length === 2 ? 'negrito' : 'italico', trechos: dentro });
      acima.push(atual);
      atual = dentro;
    } else if (peca.tipo === 'marca' && peca.papel === 'fecha') {
      atual = acima.pop() ?? raiz;
    } else {
      const texto = peca.tipo === 'marca' ? peca.marca : peca.texto;
      const ultimo = atual.at(-1);
      if (ultimo?.tipo === 'texto') ultimo.texto += texto;
      else if (texto) atual.push({ tipo: 'texto', texto });
    }
  }
  return raiz;
}

/** Lê uma linha. A ênfase não atravessa linhas, e o que não é reconhecido continua como foi escrito. */
export const trechosDaLinha = (linha: string): Trecho[] => arvore(pecasDaLinha(linha));
