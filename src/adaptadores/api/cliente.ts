import { ErroApi } from '../../aplicacao/erros';
import { PREFIXO_DA_API } from './prefixo';
import type { components } from './tipos.gen';

type Esquemas = components['schemas'];

/**
 * Provisório: as rotas de oportunidades ainda não estão no `contratos/openapi.json`. Este é o formato proposto em
 * artemishub_backend#4; quando o backend publicar o schema, troque por `Esquemas[...]` e rode `npm run tipos`.
 */
export interface OportunidadeSaida {
  id: string;
  tipo: 'vaga' | 'curso' | 'programa' | 'projeto' | 'evento';
  titulo: string;
  organizacao: string;
  uf?: string | null;
  cidade?: string | null;
  modelo?: 'remoto' | 'hibrido' | 'presencial' | null;
  nivel?: 'estagio' | 'junior' | 'pleno' | 'senior' | null;
  afirmativa: boolean;
  gratuito: boolean;
  formato?: 'online' | 'presencial' | 'hibrido' | null;
  inscricoes_ate?: string | null;
  publicada_em?: string | null;
  vista_pela_primeira_vez_em: string;
  data_do_evento?: string | null;
  url: string;
  fonte: string;
  cbo?: string | null;
  salva: boolean;
}

interface PaginaDeOportunidadesSaida {
  oportunidades: OportunidadeSaida[];
  proximo?: string | null;
  total: number;
}

interface Opcoes {
  metodo?: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** Um `FormData` vai como multipart; o resto, como JSON. */
  corpo?: unknown;
  signal?: AbortSignal;
  semCorpo?: boolean;
  prazo?: number;
}

/** Depois disso o pedido é abandonado e conta como falta de resposta. */
const PRAZO_EM_MS = 15_000;
/** A Artemis pode levar até um minuto para responder (o backend desiste dos agentes em 60 s). */
const PRAZO_DA_PERGUNTA_EM_MS = 75_000;
/** O leitor de currículo pode levar um minuto e meio (o backend desiste dele em 90 s). */
const PRAZO_DA_LEITURA_EM_MS = 120_000;

const daConversa = (id: string) => `/v1/conversas/${encodeURIComponent(id)}`;
const daPublicacao = (id: string) => `/v1/rede/publicacoes/${encodeURIComponent(id)}`;

async function erroDaResposta(resposta: Response): Promise<ErroApi> {
  // Um proxy no caminho pode responder sem JSON; o status basta.
  const corpo = (await resposta.json().catch(() => null)) as { codigo?: string; detail?: unknown } | null;
  const detalhes = Array.isArray(corpo?.detail) ? (corpo.detail as Esquemas['DetalheDeValidacao'][]) : [];
  const campos = detalhes.map((detalhe) => String(detalhe.loc[1]));
  const tipos = detalhes.map((detalhe) => String(detalhe.type));
  return new ErroApi(resposta.status, corpo?.codigo, false, campos, tipos);
}

/**
 * Mesmo endereço do app: o cookie de sessão vai sozinho, e o navegador manda o `Origin`. O prazo
 * cobre a resposta inteira; `semCorpo` não lê o que veio.
 */
async function pedir<T = void>(
  caminho: string,
  { metodo, corpo, signal, semCorpo, prazo = PRAZO_EM_MS }: Opcoes = {},
): Promise<T> {
  const controle = new AbortController();
  const desistir = () => controle.abort();
  if (signal?.aborted) desistir();
  signal?.addEventListener('abort', desistir);
  const relogio = setTimeout(desistir, prazo);
  let resposta: Response | undefined;
  // No multipart, quem escreve o Content-Type é o navegador, com a fronteira das partes.
  const emJson = corpo !== undefined && !(corpo instanceof FormData);
  try {
    resposta = await fetch(`${PREFIXO_DA_API}${caminho}`, {
      method: metodo,
      body: emJson ? JSON.stringify(corpo) : (corpo as FormData | undefined),
      headers: emJson ? { 'Content-Type': 'application/json' } : undefined,
      signal: controle.signal,
    });
    if (!resposta.ok) throw await erroDaResposta(resposta);
    return (semCorpo ? undefined : await resposta.json()) as T;
  } catch (erro) {
    // Quem pediu desistiu: não é falha da API.
    if (signal?.aborted) throw erro;
    if (erro instanceof ErroApi) throw erro;
    if (!resposta || controle.signal.aborted) throw new ErroApi(0, undefined, true);
    throw new ErroApi(resposta.status);
  } finally {
    clearTimeout(relogio);
    signal?.removeEventListener('abort', desistir);
  }
}

/** Rotas da API usadas pelo app. */
export function criarApi() {
  /** Muda quando ela entra ou sai: o que foi pedido antes disso não vale mais. */
  let epoca = 0;
  const aoPerder = new Set<() => void>();

  /** Para rotas protegidas: descarta resposta de outra sessão e avisa quando a atual acabou. */
  async function naSessao<T>(pedido: () => Promise<T>): Promise<T> {
    const inicio = epoca;
    const descartarSeAntiga = () => {
      if (inicio !== epoca) throw new DOMException('A sessão mudou', 'AbortError');
    };
    try {
      const resultado = await pedido();
      descartarSeAntiga();
      return resultado;
    } catch (erro) {
      descartarSeAntiga();
      if (erro instanceof ErroApi && erro.status === 401) aoPerder.forEach((ouvinte) => ouvinte());
      throw erro;
    }
  }

  return {
    conta: (signal?: AbortSignal) => naSessao(() => pedir<Esquemas['ContaSaida']>('/v1/conta', { signal })),

    renomear: (corpo: Esquemas['PedidoNome'], signal?: AbortSignal) =>
      naSessao(() => pedir<Esquemas['ContaSaida']>('/v1/conta', { metodo: 'PATCH', corpo, signal })),

    /** O corpo da resposta traz o token e não é lido: o navegador usa o cookie. */
    async entrar(corpo: Esquemas['PedidoLogin'], signal?: AbortSignal): Promise<void> {
      await pedir('/v1/auth/login', { metodo: 'POST', corpo, signal, semCorpo: true });
      epoca += 1;
    },

    async sair(signal?: AbortSignal): Promise<void> {
      await pedir('/v1/auth/sair', { metodo: 'POST', signal, semCorpo: true });
      epoca += 1;
    },

    cadastrar: (corpo: Esquemas['PedidoCadastro'], signal?: AbortSignal) =>
      pedir('/v1/auth/cadastro', { metodo: 'POST', corpo, signal, semCorpo: true }),

    consentimento: (signal?: AbortSignal) => pedir<Esquemas['ConsentimentoSaida']>('/v1/consentimento', { signal }),

    conversas: (cursor?: string) =>
      naSessao(() =>
        pedir<Esquemas['PaginaDeConversasSaida']>(
          `/v1/conversas${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`,
        ),
      ),

    criarConversa: () => naSessao(() => pedir<Esquemas['ConversaSaida']>('/v1/conversas', { metodo: 'POST' })),

    conversa: (id: string) => naSessao(() => pedir<Esquemas['ConversaDetalheSaida']>(daConversa(id))),

    apagarConversa: (id: string) => naSessao(() => pedir(daConversa(id), { metodo: 'DELETE', semCorpo: true })),

    apagarConversas: () => naSessao(() => pedir('/v1/conversas', { metodo: 'DELETE', semCorpo: true })),

    perguntar: (id: string, corpo: Esquemas['PedidoPergunta']) =>
      naSessao(() =>
        pedir<Esquemas['PerguntaRespondidaSaida']>(`${daConversa(id)}/mensagens`, {
          metodo: 'POST',
          corpo,
          prazo: PRAZO_DA_PERGUNTA_EM_MS,
        }),
      ),

    usarCurriculo: (id: string, corpo: Esquemas['PedidoDaConversa']) =>
      naSessao(() => pedir<Esquemas['ConversaSaida']>(daConversa(id), { metodo: 'PATCH', corpo })),

    lerCurriculo: (corpo: FormData, signal: AbortSignal) =>
      naSessao(() =>
        pedir<Esquemas['LeituraSaida']>('/v1/curriculo/leitura', {
          metodo: 'POST',
          corpo,
          signal,
          prazo: PRAZO_DA_LEITURA_EM_MS,
        }),
      ),

    curriculo: () => naSessao(() => pedir<Esquemas['CurriculoSaida']>('/v1/curriculo')),

    salvarCurriculo: (corpo: Esquemas['PedidoCurriculo']) =>
      naSessao(() => pedir<Esquemas['CurriculoSaida']>('/v1/curriculo', { metodo: 'PUT', corpo })),

    apagarCurriculo: () => naSessao(() => pedir('/v1/curriculo', { metodo: 'DELETE', semCorpo: true })),

    perfil: () => naSessao(() => pedir<Esquemas['PerfilSaida']>('/v1/perfil')),

    salvarPerfil: (corpo: Esquemas['PedidoPerfil']) =>
      naSessao(() => pedir<Esquemas['PerfilSaida']>('/v1/perfil', { metodo: 'PUT', corpo })),

    apagarPerfil: () => naSessao(() => pedir('/v1/perfil', { metodo: 'DELETE', semCorpo: true })),

    dadosDeImpacto: () => naSessao(() => pedir<Esquemas['DadosDeImpactoSaida']>('/v1/dados-de-impacto')),

    salvarDadosDeImpacto: (corpo: Esquemas['PedidoDadosDeImpacto']) =>
      naSessao(() => pedir<Esquemas['DadosDeImpactoSaida']>('/v1/dados-de-impacto', { metodo: 'PUT', corpo })),

    apagarDadosDeImpacto: () => naSessao(() => pedir('/v1/dados-de-impacto', { metodo: 'DELETE', semCorpo: true })),

    ocupacoes: (termo: string, signal?: AbortSignal) =>
      naSessao(() =>
        pedir<Esquemas['OcupacoesSaida']>(`/v1/mercado/ocupacoes?${new URLSearchParams({ termo })}`, { signal }),
      ),

    /** Só cargo e estado: o salário dela nunca vai para a API. */
    faixa: (cboFamilia: string, uf: string, signal?: AbortSignal) =>
      naSessao(() =>
        pedir<Esquemas['FaixaSaida']>(`/v1/mercado/faixa?${new URLSearchParams({ cbo_familia: cboFamilia, uf })}`, {
          signal,
        }),
      ),

    /** `consulta` já montada (tema, salvas, cursor), sem o `?`. */
    plano: () => naSessao(() => pedir<Esquemas['PlanoSaida']>('/v1/plano')),

    mudarEtapa: (alvo: string, etapa: string, corpo: Esquemas['PedidoEtapa']) =>
      naSessao(() =>
        pedir<Esquemas['EtapaSaida']>(`/v1/plano/${encodeURIComponent(alvo)}/${encodeURIComponent(etapa)}`, {
          metodo: 'PUT',
          corpo,
        }),
      ),

    publicacoes: (consulta: string) =>
      naSessao(() =>
        pedir<Esquemas['PaginaDePublicacoesSaida']>(`/v1/rede/publicacoes${consulta ? `?${consulta}` : ''}`),
      ),

    publicar: (corpo: FormData) =>
      naSessao(() => pedir<Esquemas['PublicacaoSaida']>('/v1/rede/publicacoes', { metodo: 'POST', corpo })),

    excluirPublicacao: (id: string) => naSessao(() => pedir(daPublicacao(id), { metodo: 'DELETE', semCorpo: true })),

    curtida: (id: string, ligar: boolean) =>
      naSessao(() =>
        pedir<Esquemas['CurtidaSaida']>(`${daPublicacao(id)}/curtida`, { metodo: ligar ? 'PUT' : 'DELETE' }),
      ),

    salva: (id: string, ligar: boolean) =>
      naSessao(() => pedir<Esquemas['SalvaSaida']>(`${daPublicacao(id)}/salva`, { metodo: ligar ? 'PUT' : 'DELETE' })),

    comentarios: (id: string) => naSessao(() => pedir<Esquemas['ComentariosSaida']>(`${daPublicacao(id)}/comentarios`)),

    comentar: (id: string, corpo: Esquemas['PedidoComentario']) =>
      naSessao(() => pedir<Esquemas['ComentarioSaida']>(`${daPublicacao(id)}/comentarios`, { metodo: 'POST', corpo })),

    excluirComentario: (id: string) =>
      naSessao(() => pedir(`/v1/rede/comentarios/${encodeURIComponent(id)}`, { metodo: 'DELETE', semCorpo: true })),

    oportunidades: (consulta: string) =>
      naSessao(() => pedir<PaginaDeOportunidadesSaida>(`/v1/oportunidades${consulta ? `?${consulta}` : ''}`)),

    salvaOportunidade: (id: string, ligar: boolean) =>
      naSessao(() =>
        pedir(`/v1/oportunidades/${encodeURIComponent(id)}/salva`, {
          metodo: ligar ? 'PUT' : 'DELETE',
          semCorpo: true,
        }),
      ),

    aoPerderSessao(ouvinte: () => void): () => void {
      aoPerder.add(ouvinte);
      return () => {
        aoPerder.delete(ouvinte);
      };
    },
  };
}
