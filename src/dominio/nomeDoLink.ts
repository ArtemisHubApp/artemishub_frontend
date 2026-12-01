import { urlSegura } from './links';

/** O que fazer com um `[nome](endereço)`. */
export type Veredito =
  /** Fica como foi escrito, sem link. */
  | { tipo: 'literal' }
  /** Fica como foi escrito, e o endereço pode virar link sozinho. */
  | { tipo: 'citacao' }
  /** O nome engana: o link mostra o próprio endereço. */
  | { tipo: 'endereco' }
  | { tipo: 'nome'; dominio?: string };

const CONTROLE_DE_DIRECAO = /\p{Bidi_Control}/u;
// U+2800 (braille vazio) não é espaço nem controle para o Unicode, mas não aparece.
const VISIVEL = /[^\s\p{C}\p{Z}\p{M}\p{Default_Ignorable_Code_Point}⠀]/u;
const CITACAO = /^\s*(?:rais\s*$|fonte\s*\d)/i;
const SEPARADORES = /[\s()[\]{}<>"'`“”‘’,;|*_@]+/;
const COMECA_COMO_DOMINIO = /^(?:[\p{L}\p{N}-]+\.)+\p{L}{2,}(?![\p{L}\p{N}])/u;

const semWww = (dominio: string) => dominio.replace(/^www\./, '');

/** O domínio que a palavra aparenta ser, como o navegador o leria; `undefined` se não parece endereço. */
function dominioAparente(palavra: string): string | undefined {
  const comEsquema = palavra.includes('://');
  const achado = comEsquema ? palavra : (COMECA_COMO_DOMINIO.exec(palavra)?.[0] ?? (palavra.startsWith('www.') ? palavra : undefined));
  if (achado === undefined) return undefined;
  const endereco = comEsquema ? achado : `https://${achado}`;
  // Parece endereço e não dá para ler: conta como outro destino.
  return URL.canParse(endereco) ? new URL(endereco).hostname : '';
}

function pareceOutroDestino(nome: string, destino: string): boolean {
  return nome.split(SEPARADORES).some((palavra) => {
    const dominio = dominioAparente(palavra);
    return dominio !== undefined && semWww(dominio) !== semWww(destino);
  });
}

/** O texto vem de um LLM: o nome não pode esconder nem falsear para onde o link leva. */
export function julgarLink(nome: string, endereco: string): Veredito {
  const url = urlSegura(endereco);
  if (!url || CONTROLE_DE_DIRECAO.test(nome) || !VISIVEL.test(nome)) return { tipo: 'literal' };
  if (nome.trim() === endereco) return { tipo: 'nome' };
  // Os invisíveis saem só para a comparação (um emoji composto precisa deles na tela).
  const comparavel = nome.normalize('NFKC').replace(/\p{Cf}/gu, '').toLowerCase();
  if (CITACAO.test(comparavel.replace(/[*_]/g, ''))) return { tipo: 'citacao' };
  if (pareceOutroDestino(comparavel, url.hostname)) return { tipo: 'endereco' };
  return { tipo: 'nome', dominio: url.hostname };
}
