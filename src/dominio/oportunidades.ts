/**
 * Oportunidades (vagas, cursos, programas, projetos e eventos) coletadas de fontes conferidas: tipos, regra de
 * prazo, ordem e filtros que não dependem da tela. Contrato proposto em artemishub_backend#4.
 */
import { UFS } from './perfil';

export type TipoDeOportunidade = 'vaga' | 'curso' | 'programa' | 'projeto' | 'evento';
export type Modelo = 'remoto' | 'hibrido' | 'presencial';
export type Nivel = 'estagio' | 'junior' | 'pleno' | 'senior';
export type Ordem = 'prazo' | 'recentes';

/** Datas são dias do calendário, como a API manda: "2026-12-20". */
export type Dia = string;

export interface Oportunidade {
  id: string;
  tipo: TipoDeOportunidade;
  titulo: string;
  organizacao: string;
  uf: string | null;
  cidade: string | null;
  modelo: Modelo | null;
  nivel: Nivel | null;
  afirmativa: boolean;
  gratuito: boolean;
  online: boolean;
  inscricoesAte: Dia | null;
  publicadaEm: Dia | null;
  /** Sempre presente: a coleta preenche quando viu a oportunidade pela primeira vez. */
  vistaEm: Dia;
  dataDoEvento: Dia | null;
  url: string;
  fonte: string;
  /** Só vagas: a ocupação da CBO, 6 dígitos; a faixa da RAIS é da família (os 4 primeiros). */
  cbo: string | null;
  salva: boolean;
}

export const MODELOS: readonly { codigo: Modelo; rotulo: string }[] = [
  { codigo: 'remoto', rotulo: 'Remoto' },
  { codigo: 'hibrido', rotulo: 'Híbrido' },
  { codigo: 'presencial', rotulo: 'Presencial' },
];

export const NIVEIS: readonly { codigo: Nivel; rotulo: string }[] = [
  { codigo: 'estagio', rotulo: 'Estágio' },
  { codigo: 'junior', rotulo: 'Júnior' },
  { codigo: 'pleno', rotulo: 'Pleno' },
  { codigo: 'senior', rotulo: 'Sênior' },
];

export const ORDENS: readonly { codigo: Ordem; rotulo: string }[] = [
  { codigo: 'prazo', rotulo: 'Prazo mais próximo' },
  { codigo: 'recentes', rotulo: 'Mais recentes' },
];

export const ESTADOS = UFS.filter((uf) => uf.codigo !== 'EX');

/** A ordem ao abrir. Se a maioria das vagas reais vier sem prazo, passa a "recentes" (decisão com a coleta). */
export const ORDEM_PADRAO: Ordem = 'prazo';
/** "Só afirmativas" ao abrir. Depende de a coleta trazer todas as vagas de STEM ou só as afirmativas. */
export const SO_AFIRMATIVAS_PADRAO = false;
/** Até quantos dias o prazo é urgente: pílula vermelha na lista e a faixa da semana na Academia. */
export const PRAZO_URGENTE_DIAS = 7;

const DIA_EM_MS = 86_400_000;
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function partes(dia: Dia): [number, number, number] {
  const [ano = 0, mes = 1, data = 1] = dia.split('-').map(Number);
  return [ano, mes, data];
}

/** Dias de hoje até o dia (negativo se já passou), pelo calendário local, sem a hora. */
export function diasAte(dia: Dia, agora: Date): number {
  const [ano, mes, data] = partes(dia);
  return Math.round(
    (Date.UTC(ano, mes - 1, data) - Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate())) / DIA_EM_MS,
  );
}

/** "20 dez". */
export function diaCurto(dia: Dia): string {
  const [, mes, data] = partes(dia);
  return `${data} ${MESES[mes - 1]}`;
}

/** O mês em três letras e o dia, para o selo da data do evento. */
export function seloDoDia(dia: Dia): { mes: string; dia: string } {
  const [, mes, data] = partes(dia);
  return { mes: (MESES[mes - 1] ?? '').toUpperCase(), dia: String(data) };
}

const publicacao = (o: Oportunidade): Dia => o.publicadaEm ?? o.vistaEm;

export interface Prazo {
  urgente: boolean;
  texto: string;
}

/** O que o card diz do prazo; sem `inscricoesAte`, há quanto tempo saiu. */
export function prazo(o: Oportunidade, agora: Date): Prazo {
  if (o.inscricoesAte) {
    const dias = diasAte(o.inscricoesAte, agora);
    if (dias < 0) return { urgente: false, texto: 'Inscrições encerradas' };
    if (dias <= PRAZO_URGENTE_DIAS) {
      const texto = dias === 0 ? 'Fecha hoje' : dias === 1 ? 'Fecha amanhã' : `Fecha em ${dias} dias`;
      return { urgente: true, texto };
    }
    return { urgente: false, texto: `Inscrições até ${diaCurto(o.inscricoesAte)}` };
  }
  const ha = -diasAte(publicacao(o), agora);
  const texto = ha <= 0 ? 'Publicada hoje' : ha === 1 ? 'Publicada ontem' : `Publicada há ${ha} dias`;
  return { urgente: false, texto };
}

/** 0: com prazo aberto; 1: sem prazo; 2: prazo vencido. */
function grupo(o: Oportunidade, agora: Date): number {
  if (!o.inscricoesAte) return 1;
  return diasAte(o.inscricoesAte, agora) < 0 ? 2 : 0;
}

const maisRecentePrimeiro = (a: Oportunidade, b: Oportunidade) => publicacao(b).localeCompare(publicacao(a));

/**
 * "prazo": com prazo, do mais próximo ao mais distante; depois as sem prazo, das mais recentes; as vencidas no fim.
 * "recentes": só pela data de publicação. Devolve uma lista nova.
 */
export function ordenar(lista: readonly Oportunidade[], ordem: Ordem, agora: Date): Oportunidade[] {
  if (ordem === 'recentes') return [...lista].sort(maisRecentePrimeiro);
  return [...lista].sort((a, b) => {
    const porGrupo = grupo(a, agora) - grupo(b, agora);
    if (porGrupo !== 0) return porGrupo;
    if (grupo(a, agora) === 0) return (a.inscricoesAte ?? '').localeCompare(b.inscricoesAte ?? '');
    return maisRecentePrimeiro(a, b);
  });
}

export function local(o: Oportunidade): string {
  return [o.cidade, o.uf].filter(Boolean).join(', ') || 'Brasil';
}

export const rotuloDoModelo = (modelo: Modelo) => MODELOS.find((m) => m.codigo === modelo)?.rotulo ?? modelo;
export const rotuloDoNivel = (nivel: Nivel) => NIVEIS.find((n) => n.codigo === nivel)?.rotulo ?? nivel;
export const nomeDoEstado = (uf: string) => ESTADOS.find((e) => e.codigo === uf)?.rotulo ?? uf;

/** O que a tela de Vagas filtra; vai inteiro para a URL. */
export interface ConsultaDeVagas {
  busca?: string;
  uf?: string;
  modelos: Modelo[];
  niveis: Nivel[];
  afirmativas: boolean;
  salvas: boolean;
  ordem: Ordem;
}

function lista<T extends string>(texto: string | null, validos: readonly { codigo: T }[]): T[] {
  const codigos = validos.map((v) => v.codigo);
  return (texto ?? '').split(',').filter((valor): valor is T => (codigos as string[]).includes(valor));
}

export function consultaDaUrl(params: URLSearchParams): ConsultaDeVagas {
  const busca = params.get('busca')?.trim();
  const uf = params.get('uf') ?? '';
  const afirmativas = params.get('afirmativas');
  const ordem = params.get('ordem');
  return {
    ...(busca ? { busca } : {}),
    ...(ESTADOS.some((e) => e.codigo === uf) ? { uf } : {}),
    modelos: lista(params.get('modelo'), MODELOS),
    niveis: lista(params.get('nivel'), NIVEIS),
    afirmativas: afirmativas === null ? SO_AFIRMATIVAS_PADRAO : afirmativas === '1',
    salvas: params.get('salvas') === '1',
    ordem: ORDENS.some((o) => o.codigo === ordem) ? (ordem as Ordem) : ORDEM_PADRAO,
  };
}

/** Só o que difere do padrão entra na URL. */
export function urlDaConsulta(consulta: ConsultaDeVagas): string {
  const params = new URLSearchParams();
  const busca = consulta.busca?.trim();
  if (busca) params.set('busca', busca);
  if (consulta.uf) params.set('uf', consulta.uf);
  if (consulta.modelos.length) params.set('modelo', consulta.modelos.join(','));
  if (consulta.niveis.length) params.set('nivel', consulta.niveis.join(','));
  if (consulta.afirmativas !== SO_AFIRMATIVAS_PADRAO) params.set('afirmativas', consulta.afirmativas ? '1' : '0');
  if (consulta.salvas) params.set('salvas', '1');
  if (consulta.ordem !== ORDEM_PADRAO) params.set('ordem', consulta.ordem);
  return params.toString();
}

/** Quantos filtros estão ligados (a busca e a ordem não contam). */
export function filtrosLigados(consulta: ConsultaDeVagas): number {
  return (
    (consulta.uf ? 1 : 0) +
    consulta.modelos.length +
    consulta.niveis.length +
    (consulta.afirmativas ? 1 : 0) +
    (consulta.salvas ? 1 : 0)
  );
}

/** "Bahia, afirmativas, remoto, pleno": a linha que resume a lista no celular. */
export function resumoDosFiltros(consulta: ConsultaDeVagas): string {
  return [
    consulta.salvas ? 'salvas' : null,
    consulta.uf ? nomeDoEstado(consulta.uf) : null,
    consulta.afirmativas ? 'afirmativas' : null,
    ...consulta.modelos.map((m) => rotuloDoModelo(m).toLowerCase()),
    ...consulta.niveis.map((n) => rotuloDoNivel(n).toLowerCase()),
  ]
    .filter(Boolean)
    .join(', ');
}

/** Sem filtros: a consulta limpa, mantendo a busca e a ordem. */
export function semFiltros(consulta: ConsultaDeVagas): ConsultaDeVagas {
  return {
    ...(consulta.busca ? { busca: consulta.busca } : {}),
    modelos: [],
    niveis: [],
    afirmativas: false,
    salvas: false,
    ordem: consulta.ordem,
  };
}
