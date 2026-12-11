import { responder } from './servidorFalso';

/** Oportunidades fictícias, no formato proposto para a API (artemishub_backend#4). Nada do canvas. */
export function oportunidadeNaApi(campos: Record<string, unknown> = {}) {
  return {
    id: 'v1',
    tipo: 'vaga',
    titulo: 'Analista de dados júnior',
    organizacao: 'Empresa Fictícia A',
    uf: 'BA',
    cidade: 'Salvador',
    modelo: 'hibrido',
    nivel: 'junior',
    afirmativa: true,
    gratuito: true,
    formato: 'presencial',
    inscricoes_ate: '2026-12-07',
    publicada_em: '2026-12-01',
    vista_pela_primeira_vez_em: '2026-12-02',
    data_do_evento: null,
    url: 'https://example.com/vagas/v1',
    fonte: 'página de carreiras fictícia',
    cbo: '212405',
    salva: false,
    ...campos,
  };
}

/** Fecha em 3 dias (hoje é 4 de dezembro de 2026 nos testes). */
export const URGENTE = oportunidadeNaApi();
/** Prazo distante. */
export const COM_DATA = oportunidadeNaApi({
  id: 'v2',
  titulo: 'Engenheira de dados',
  organizacao: 'Empresa Fictícia B',
  modelo: 'presencial',
  nivel: 'pleno',
  inscricoes_ate: '2026-12-20',
  publicada_em: '2026-11-30',
  cbo: '212410',
});
/** Sem prazo e sem data da fonte: conta de quando a coleta viu. */
export const SEM_PRAZO = oportunidadeNaApi({
  id: 'v3',
  titulo: 'Cientista de dados',
  organizacao: 'Empresa Fictícia C',
  uf: null,
  cidade: null,
  modelo: 'remoto',
  nivel: 'pleno',
  afirmativa: false,
  inscricoes_ate: null,
  publicada_em: null,
  vista_pela_primeira_vez_em: '2026-11-28',
  cbo: '211215',
});

export const pagina = (oportunidades: unknown[], proximo: string | null = null, total = oportunidades.length) => ({
  oportunidades,
  proximo,
  total,
});

/** A consulta que a tela de Vagas faz ao abrir, sem filtros. */
export const VAGAS = 'GET /v1/oportunidades?tipo=vaga&ordem=prazo';
export const salvar = (id: string) => `PUT /v1/oportunidades/${id}/salva`;
export const tirarDasSalvas = (id: string) => `DELETE /v1/oportunidades/${id}/salva`;

export const ROTAS_DAS_VAGAS = {
  [VAGAS]: responder(200, pagina([SEM_PRAZO, COM_DATA, URGENTE])),
};

/** Academia: um de cada tipo, com dados inventados. Hoje é 4 de dezembro de 2026 nos testes. */
export const CURSO = oportunidadeNaApi({
  id: 'a1',
  tipo: 'curso',
  titulo: 'Python para análise de dados',
  organizacao: 'Instituição Fictícia A',
  uf: null,
  cidade: null,
  modelo: 'remoto',
  nivel: null,
  afirmativa: false,
  formato: 'online',
  inscricoes_ate: '2026-12-07',
  url: 'https://example.com/academia/a1',
  fonte: 'site fictício da instituição',
  cbo: null,
});
export const EVENTO = oportunidadeNaApi({
  id: 'a2',
  tipo: 'evento',
  titulo: 'Encontro de mulheres em tecnologia',
  organizacao: 'Comunidade Fictícia B',
  modelo: 'presencial',
  nivel: null,
  afirmativa: false,
  inscricoes_ate: '2026-12-10',
  data_do_evento: '2026-12-13',
  url: 'https://example.com/academia/a2',
  fonte: 'página fictícia do evento',
  cbo: null,
});
export const PROGRAMA = oportunidadeNaApi({
  id: 'a3',
  tipo: 'programa',
  titulo: 'Formação em dados para mulheres',
  organizacao: 'Empresa Fictícia C',
  modelo: 'hibrido',
  formato: 'hibrido',
  nivel: null,
  inscricoes_ate: '2026-12-16',
  url: 'https://example.com/academia/a3',
  fonte: 'página fictícia do programa',
  cbo: null,
});
export const PROJETO_PAGO = oportunidadeNaApi({
  id: 'a4',
  tipo: 'projeto',
  titulo: 'Projeto de código aberto com mentoria',
  organizacao: 'Comunidade Fictícia D',
  uf: null,
  cidade: null,
  modelo: 'remoto',
  nivel: null,
  afirmativa: false,
  gratuito: false,
  formato: 'online',
  inscricoes_ate: null,
  publicada_em: '2026-11-30',
  url: 'https://example.com/academia/a4',
  fonte: 'repositório fictício',
  cbo: null,
});

/** A consulta que a Academia faz ao abrir, sem filtros: tudo menos vagas. */
export const ACADEMIA = 'GET /v1/oportunidades?tipo=curso&tipo=programa&tipo=projeto&tipo=evento&ordem=prazo';
export const ROTAS_DA_ACADEMIA = {
  [ACADEMIA]: responder(200, pagina([PROJETO_PAGO, PROGRAMA, EVENTO, CURSO])),
};
