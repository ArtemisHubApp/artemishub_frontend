/** Rede Artemis: temas, filtros, limites e textos que não dependem da tela (frontend#29). */

export type Tema = 'carreira' | 'trocas' | 'mentoria';

export const TEMAS: readonly { codigo: Tema; rotulo: string }[] = [
  { codigo: 'carreira', rotulo: 'Carreira' },
  { codigo: 'trocas', rotulo: 'Trocas' },
  { codigo: 'mentoria', rotulo: 'Mentoria' },
];

export const CAMINHO_DA_REDE = '/rede';
export const TAMANHO_DA_PUBLICACAO = 1000;
export const TAMANHO_DO_COMENTARIO = 500;
export const TAMANHO_DA_BUSCA = 100;
export const TAMANHO_DA_DESCRICAO = 300;
export const LIMITE_DA_IMAGEM = 5 * 1024 * 1024;
const TIPOS_DE_IMAGEM = ['image/png', 'image/jpeg', 'image/webp'];

/** A tag escolhida e, se ela digitou, a busca no texto (combina com qualquer tag). */
export type Filtro = ({ tipo: 'todos' } | { tipo: 'tema'; tema: Tema } | { tipo: 'salvas' }) & { busca?: string };

export interface Autora {
  apelido: string;
  area: string | null;
}

export interface Publicacao {
  id: string;
  autora: Autora;
  tema: Tema;
  texto: string;
  imagem: { url: string; descricao: string | null } | null;
  criadaEm: Date;
  curtidas: number;
  curtida: boolean;
  salva: boolean;
  comentarios: number;
  minha: boolean;
}

export interface Comentario {
  id: string;
  autora: Autora;
  texto: string;
  criadoEm: Date;
  meu: boolean;
}

export type ProblemaDaImagem = 'formato' | 'tamanho';

export function rotuloDoTema(tema: Tema): string {
  return TEMAS.find((t) => t.codigo === tema)?.rotulo ?? tema;
}

function ehTema(valor: string | null): valor is Tema {
  return TEMAS.some((t) => t.codigo === valor);
}

/** Busca só com espaços não conta. */
export function limparBusca(texto: string | null | undefined): string | undefined {
  const limpa = texto?.trim();
  return limpa ? limpa : undefined;
}

function comBusca(filtro: Filtro, busca: string | undefined): Filtro {
  return busca ? { ...filtro, busca } : filtro;
}

export function filtroDaUrl(params: URLSearchParams): Filtro {
  const busca = limparBusca(params.get('busca'));
  if (params.get('salvas') === '1') return comBusca({ tipo: 'salvas' }, busca);
  const tema = params.get('tema');
  return comBusca(ehTema(tema) ? { tipo: 'tema', tema } : { tipo: 'todos' }, busca);
}

export function urlDoFiltro(filtro: Filtro): string {
  const params = new URLSearchParams();
  if (filtro.tipo === 'salvas') params.set('salvas', '1');
  if (filtro.tipo === 'tema') params.set('tema', filtro.tema);
  const busca = limparBusca(filtro.busca);
  if (busca) params.set('busca', busca);
  const consulta = params.toString();
  return consulta ? `${CAMINHO_DA_REDE}?${consulta}` : CAMINHO_DA_REDE;
}

/** Mesma tag, com ou sem busca: é o que liga o botão do filtro. */
export function mesmoFiltro(a: Filtro, b: Filtro): boolean {
  return urlDoFiltro({ ...a, busca: undefined }) === urlDoFiltro({ ...b, busca: undefined });
}

const MINUTO = 60_000;
const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];

function inicioDoDia(data: Date): number {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate()).getTime();
}

/** "agora", "há 5 minutos", "há 2 horas" (até 24 h), "ontem", "há 3 dias" e, a partir de 7 dias, "12 de nov.". */
export function quando(criada: Date, agora: Date): string {
  const minutos = Math.floor((agora.getTime() - criada.getTime()) / MINUTO);
  if (minutos < 1) return 'agora';
  if (minutos < 60) return minutos === 1 ? 'há 1 minuto' : `há ${minutos} minutos`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return horas === 1 ? 'há 1 hora' : `há ${horas} horas`;
  // Daí em diante, pelo calendário de quem lê (no mínimo 1 dia).
  const dias = Math.max(1, Math.round((inicioDoDia(agora) - inicioDoDia(criada)) / (24 * 60 * MINUTO)));
  if (dias === 1) return 'ontem';
  if (dias < 7) return `há ${dias} dias`;
  return `${criada.getDate()} de ${MESES[criada.getMonth()]}`;
}

/** Conferido antes de enviar; o backend confere de novo pelos bytes. */
export function problemaDaImagem(arquivo: { type: string; size: number }): ProblemaDaImagem | null {
  if (!TIPOS_DE_IMAGEM.includes(arquivo.type)) return 'formato';
  if (arquivo.size > LIMITE_DA_IMAGEM) return 'tamanho';
  return null;
}

export const TEXTO_DO_PROBLEMA: Record<ProblemaDaImagem, string> = {
  formato: 'Use PNG, JPG ou WebP.',
  tamanho: 'A imagem passa de 5 MB.',
};

export function oQueFalta(texto: string, tema: Tema | null): string | null {
  const semTexto = !texto.trim();
  if (semTexto && !tema) return 'Escreva o texto e escolha um tema.';
  if (semTexto) return 'Escreva o texto da publicação.';
  if (!tema) return 'Escolha um tema.';
  return null;
}

export function textoAlternativo(descricao: string | null, apelido: string): string {
  return descricao?.trim() || `Imagem enviada por ${apelido}`;
}
