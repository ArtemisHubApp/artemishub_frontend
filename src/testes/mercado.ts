import { CHEIO, naApi } from './perfil';
import { responder } from './servidorFalso';

const RECORTE = { n: 9802, p25: 3900, p50: 4800, p75: 6200, p50_tempo_integral: 4900 };
const FONTE = 'RAIS Vínculos 2025 (MTE/PDET), setor privado, ocupações STEM';

export const OCUPACAO_NA_API = {
  cbo: '212405',
  cbo_nome: 'Analista de desenvolvimento de sistemas',
  cbo_familia: '2124',
  cbo_familia_nome: 'Analistas de tecnologia da informação',
};
export const ESTATISTICO_NA_API = {
  cbo: '211110',
  cbo_nome: 'Estatístico',
  cbo_familia: '2111',
  cbo_familia_nome: 'Profissionais da estatística',
};

export function faixaNaApi(campos: Record<string, unknown> = {}) {
  return {
    cbo_familia: '2124',
    cbo_familia_nome: 'Analistas de tecnologia da informação',
    uf_pedida: 'BA',
    uf_usada: 'BA',
    ano: 2025,
    fonte: FONTE,
    suficiente: true,
    por_sexo: {
      todos: RECORTE,
      feminino: { ...RECORTE, n: 1947, p50: 4400 },
      masculino: { ...RECORTE, n: 7855, p50: 4900 },
    },
    diferenca_bruta_mediana_pct: 10.2,
    avisos: [],
    ...campos,
  };
}

export const SEM_DADOS_NA_API = faixaNaApi({
  uf_usada: null,
  suficiente: false,
  por_sexo: { todos: null, feminino: null, masculino: null },
  diferenca_bruta_mediana_pct: null,
});

/** Perfil com cargo e estado, e as rotas que a tela chama ao abrir com ele. */
export const ROTAS_DO_PERFIL = {
  'GET /v1/perfil': responder(200, naApi(CHEIO)),
  'GET /v1/mercado/ocupacoes?termo=Analista+de+dados': responder(200, { ocupacoes: [OCUPACAO_NA_API] }),
  'GET /v1/mercado/faixa?cbo_familia=2124&uf=BA': responder(200, faixaNaApi()),
};
