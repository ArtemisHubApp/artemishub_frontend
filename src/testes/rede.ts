import { responder } from './servidorFalso';

/** Publicações de exemplo do quadro 15; nomes e textos inventados. */
export function publicacaoNaApi(campos: Record<string, unknown> = {}) {
  return {
    id: 'p1',
    autora: { apelido: 'Ana', area: 'Dados e IA' },
    tema: 'carreira',
    texto: 'Consegui um reajuste depois de levar a faixa da RAIS para a conversa e mostrar minhas entregas em números.',
    imagem: {
      url: '/v1/rede/imagens/p1',
      descricao: 'Planilha com as entregas do semestre e o impacto de cada uma em números',
    },
    criada_em: '2026-12-04T13:00:00Z',
    curtidas: 12,
    curtida: false,
    salva: false,
    comentarios: 2,
    minha: false,
    ...campos,
  };
}

export const DA_ANA = publicacaoNaApi();
export const DA_BIA = publicacaoNaApi({
  id: 'p2',
  autora: { apelido: 'Bia', area: 'Desenvolvimento de software' },
  tema: 'trocas',
  texto: 'Alguém aqui saiu do suporte para desenvolvimento? Quero saber o que vocês estudaram primeiro.',
  imagem: null,
  criada_em: '2026-12-03T13:00:00Z',
  curtidas: 5,
  comentarios: 1,
});
export const DA_JULIANA = publicacaoNaApi({
  id: 'p3',
  autora: { apelido: 'Juliana', area: 'Produto e design' },
  tema: 'mentoria',
  texto: 'Topo conversar 30 minutos por semana com quem está começando em pesquisa com usuárias.',
  imagem: null,
  criada_em: '2026-12-01T13:00:00Z',
  curtidas: 8,
  comentarios: 1,
  minha: true,
});

export const pagina = (publicacoes: unknown[], proximo: string | null = null) => ({ publicacoes, proximo });

export function comentarioNaApi(campos: Record<string, unknown> = {}) {
  return {
    id: 'c1',
    autora: { apelido: 'Bia', area: 'Desenvolvimento de software' },
    texto: 'Que bom! Você levou a mediana ou o 75º percentil como pedido?',
    criado_em: '2026-12-04T14:00:00Z',
    meu: false,
    ...campos,
  };
}

export const FEED = 'GET /v1/rede/publicacoes';
export const PUBLICAR = 'POST /v1/rede/publicacoes';
export const ROTAS_DA_REDE = {
  [FEED]: responder(200, pagina([DA_ANA, DA_BIA, DA_JULIANA])),
};
