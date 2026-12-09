import type { ConsultaDeOportunidades, PortaOportunidades } from '../aplicacao/oportunidades/PortaOportunidades';
import type { Oportunidade } from '../dominio/oportunidades';
import { criarApi, type OportunidadeSaida } from './api/cliente';

function oportunidadeDoBackend(saida: OportunidadeSaida): Oportunidade {
  return {
    id: saida.id,
    tipo: saida.tipo,
    titulo: saida.titulo,
    organizacao: saida.organizacao,
    uf: saida.uf ?? null,
    cidade: saida.cidade ?? null,
    modelo: saida.modelo ?? null,
    nivel: saida.nivel ?? null,
    afirmativa: saida.afirmativa,
    gratuito: saida.gratuito,
    formato: saida.formato ?? null,
    inscricoesAte: saida.inscricoes_ate ?? null,
    publicadaEm: saida.publicada_em ?? null,
    vistaEm: saida.vista_pela_primeira_vez_em,
    dataDoEvento: saida.data_do_evento ?? null,
    url: saida.url,
    fonte: saida.fonte,
    cbo: saida.cbo ?? null,
    salva: saida.salva,
  };
}

/** Listas viram o parâmetro repetido; booleanos só vão quando ligados, menos `gratuito`, que filtra nos dois sentidos. */
function consulta(filtros: ConsultaDeOportunidades, cursor?: string): string {
  const parametros = new URLSearchParams();
  filtros.tipos?.forEach((tipo) => parametros.append('tipo', tipo));
  const busca = filtros.busca?.trim();
  if (busca) parametros.set('busca', busca);
  if (filtros.uf) parametros.set('uf', filtros.uf);
  filtros.modelos?.forEach((modelo) => parametros.append('modelo', modelo));
  filtros.niveis?.forEach((nivel) => parametros.append('nivel', nivel));
  if (filtros.afirmativa) parametros.set('afirmativa', 'true');
  if (filtros.gratuito !== undefined) parametros.set('gratuito', String(filtros.gratuito));
  filtros.formatos?.forEach((formato) => parametros.append('formato', formato));
  if (filtros.salvas) parametros.set('salvas', 'true');
  parametros.set('ordem', filtros.ordem);
  if (cursor) parametros.set('cursor', cursor);
  return parametros.toString();
}

/** PortaOportunidades sobre a API HTTP; use o mesmo `api` da sessão, para o 401 encerrá-la. */
export function criarOportunidadesHttp(api = criarApi()): PortaOportunidades {
  return {
    async listar(filtros, cursor) {
      const saida = await api.oportunidades(consulta(filtros, cursor));
      return {
        oportunidades: saida.oportunidades.map(oportunidadeDoBackend),
        proximo: saida.proximo ?? null,
        total: saida.total,
      };
    },
    async salvar(id, ligar) {
      await api.salvaOportunidade(id, ligar);
    },
  };
}
