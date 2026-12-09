import type { Page } from '@playwright/test';
import type { components } from '../src/adaptadores/api/tipos.gen';
import { IMPACTO_VAZIO_NA_API, naApi, CHEIO, PERFIL_NOVO } from '../src/testes/perfil';
import { PLANO_VAZIO } from '../src/testes/plano';

type Esquemas = components['schemas'];
export type Persona = 'visitante' | 'usuaria' | 'recem-chegada';
type Resposta = { status: number; corpo?: unknown; tipo?: string };

const DATA = '2026-12-01T12:00:00Z';
const USUARIA: Esquemas['ContaSaida'] = {
  id: '11111111-1111-4111-8111-111111111111',
  nome: 'Juliana',
  email: 'juliana@example.com',
};

export const ID_DA_CONVERSA = 'aaaaaaaa-0000-4000-8000-000000000001';
const CONVERSA = { id: ID_DA_CONVERSA, titulo: 'Salário em SP', criada_em: DATA, atualizada_em: DATA, usa_curriculo: false };
const mensagem = (id: string, papel: 'usuaria' | 'artemis', texto: string, perguntaId: string | null) => ({
  id,
  papel,
  texto,
  criada_em: DATA,
  aprovada: papel === 'artemis',
  bloqueada: false,
  pergunta_id: perguntaId,
});

const RECORTE = { n: 9802, p25: 3900, p50: 4800, p75: 6200, p50_tempo_integral: 4900 };
const FAIXA = {
  cbo_familia: '2124',
  cbo_familia_nome: 'Analistas de tecnologia da informação',
  uf_pedida: 'BA',
  uf_usada: 'BA',
  ano: 2025,
  fonte: 'RAIS Vínculos 2025 (MTE/PDET), setor privado, ocupações STEM',
  suficiente: true,
  por_sexo: {
    todos: RECORTE,
    feminino: { ...RECORTE, n: 1947, p50: 4400 },
    masculino: { ...RECORTE, n: 7855, p50: 4900 },
  },
  diferenca_bruta_mediana_pct: 10.2,
  avisos: [],
};
const OCUPACAO = {
  cbo: '212405',
  cbo_nome: 'Analista de desenvolvimento de sistemas',
  cbo_familia: '2124',
  cbo_familia_nome: 'Analistas de tecnologia da informação',
};

const publicacao = (campos: Record<string, unknown>) => ({
  id: 'p1',
  autora: { apelido: 'Ana', area: 'Dados e IA' },
  tema: 'carreira',
  texto: 'Consegui um reajuste depois de levar a faixa da RAIS para a conversa e mostrar minhas entregas em números.',
  imagem: { url: '/v1/rede/imagens/p1', descricao: 'Planilha com as entregas do semestre e o impacto de cada uma em números' },
  criada_em: '2026-12-04T13:00:00Z',
  curtidas: 12,
  curtida: false,
  salva: false,
  comentarios: 2,
  minha: false,
  ...campos,
});
const FEED = {
  publicacoes: [
    publicacao({}),
    publicacao({ id: 'p2', autora: { apelido: 'Bia', area: 'Desenvolvimento de software' }, tema: 'trocas', imagem: null, texto: 'Alguém aqui saiu do suporte para desenvolvimento?', curtidas: 5, comentarios: 1 }),
    publicacao({ id: 'p3', autora: { apelido: 'Juliana', area: 'Produto e design' }, tema: 'mentoria', imagem: null, texto: 'Topo conversar 30 minutos por semana com quem está começando.', curtidas: 8, comentarios: 1, minha: true }),
  ],
  proximo: null,
};

/** Academia: um curso e um evento fictícios, no formato proposto em artemishub_backend#4. */
const oportunidade = (campos: Record<string, unknown>) => ({
  id: 'a1',
  tipo: 'curso',
  titulo: 'Python para análise de dados',
  organizacao: 'Instituição Fictícia A',
  uf: null,
  cidade: null,
  modelo: 'remoto',
  nivel: null,
  afirmativa: false,
  gratuito: true,
  formato: 'online',
  inscricoes_ate: '2027-03-01',
  publicada_em: '2026-12-01',
  vista_pela_primeira_vez_em: '2026-12-02',
  data_do_evento: null,
  url: 'https://example.com/academia/a1',
  fonte: 'site fictício da instituição',
  cbo: null,
  salva: false,
  ...campos,
});
const OPORTUNIDADES = {
  oportunidades: [
    oportunidade({}),
    oportunidade({ id: 'a2', tipo: 'evento', titulo: 'Encontro de mulheres em tecnologia', organizacao: 'Comunidade Fictícia B', modelo: 'presencial', uf: 'BA', cidade: 'Salvador', formato: 'presencial', inscricoes_ate: '2027-03-10', data_do_evento: '2027-03-13', url: 'https://example.com/academia/a2' }),
  ],
  proximo: null,
  total: 2,
};

const ok = (corpo: unknown): Resposta => ({ status: 200, corpo });
const naoEncontrado: Resposta = { status: 404, corpo: { detail: 'x' } };

/** Rotas em comum: o que a tela pede ao abrir, como a API devolve (caminho do contrato, sem o prefixo `/api`). */
const COM_SESSAO: Record<string, Resposta> = {
  'GET /v1/conta': ok(USUARIA),
  'GET /v1/curriculo': naoEncontrado,
  'GET /v1/dados-de-impacto': ok(IMPACTO_VAZIO_NA_API),
  'GET /v1/plano': ok(PLANO_VAZIO),
  'GET /v1/conversas': ok({ itens: [CONVERSA], proximo: null }),
  [`GET /v1/conversas/${ID_DA_CONVERSA}`]: ok({
    ...CONVERSA,
    mensagens: [
      mensagem('p1', 'usuaria', 'Qual a faixa salarial de analista de dados em São Paulo?', null),
      mensagem('r1', 'artemis', 'Segundo a RAIS 2025, a mediana de analista de dados em São Paulo é de R$ 4.800.', 'p1'),
    ],
  }),
  'GET /v1/mercado/ocupacoes?termo=Analista+de+dados': ok({ ocupacoes: [OCUPACAO] }),
  'GET /v1/mercado/faixa?cbo_familia=2124&uf=BA': ok(FAIXA),
  'GET /v1/rede/publicacoes': ok(FEED),
  'GET /v1/oportunidades': ok(OPORTUNIDADES),
};

const ROTAS: Record<Persona, Record<string, Resposta>> = {
  visitante: {
    'GET /v1/conta': { status: 401, corpo: { detail: 'Token inválido ou vencido' } },
    'GET /v1/consentimento': ok({ versao: '2026-12-03', texto: 'Texto de consentimento de exemplo.' }),
  },
  usuaria: { ...COM_SESSAO, 'GET /v1/perfil': ok(naApi(CHEIO)) },
  'recem-chegada': {
    ...COM_SESSAO,
    'GET /v1/perfil': ok(naApi(PERFIL_NOVO, null)),
    'PUT /v1/perfil': ok(naApi(PERFIL_NOVO)),
  },
};

// 1×1 transparente: basta para a imagem da Rede carregar.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

/**
 * Responde `/api/v1/...` com os dados fictícios da persona. Pedido sem resposta simulada devolve 599 e
 * entra em `naoSimuladas`, para o teste falhar em vez de o mock ficar para trás do app.
 */
export async function instalarApi(page: Page, persona: Persona): Promise<{ naoSimuladas: string[] }> {
  const naoSimuladas: string[] = [];
  await page.route('**/api/v1/**', async (rota) => {
    const pedido = rota.request();
    const url = new URL(pedido.url());
    if (pedido.method() === 'GET' && url.pathname.startsWith('/api/v1/rede/imagens/')) {
      return rota.fulfill({ status: 200, contentType: 'image/png', body: PNG });
    }
    const chave = `${pedido.method()} ${url.pathname.slice('/api'.length)}${url.search}`;
    const resposta = ROTAS[persona][chave] ?? ROTAS[persona][chave.split('?')[0] ?? chave];
    if (!resposta) {
      naoSimuladas.push(chave);
      return rota.fulfill({ status: 599, json: { detail: `Rota não simulada: ${chave}` } });
    }
    return rota.fulfill({ status: resposta.status, json: resposta.corpo });
  });
  return { naoSimuladas };
}
