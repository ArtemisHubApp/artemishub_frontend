import { vi } from 'vitest';
import { IMPACTO_VAZIO_NA_API, PERFIL_RESOLVIDO_NA_API } from './perfil';
import { PLANO_VAZIO } from './plano';

/** O que o servidor falso devolve; `'sem-rede'` faz o fetch falhar como sem conexão. */
export type RespostaFalsa = { status: number; corpo?: unknown } | 'sem-rede';
type Rota = () => RespostaFalsa | Promise<RespostaFalsa>;

export const USUARIA = { id: '11111111-1111-4111-8111-111111111111', nome: 'Juliana', email: 'juliana@example.com' };

export const conta = (usuaria = USUARIA): Rota => () => ({ status: 200, corpo: usuaria });
export const semSessao: Rota = () => ({ status: 401, corpo: { detail: 'Token inválido ou vencido' } });
export const responder = (status: number, corpo?: unknown): Rota => () => ({ status, corpo });

/** Promessa que o teste resolve quando quiser, para simular resposta atrasada. */
export function adiado<T = RespostaFalsa>() {
  let resolver!: (valor: T) => void;
  const promessa = new Promise<T>((cumprir) => {
    resolver = cumprir;
  });
  return { promessa, resolver };
}

/**
 * Substitui o `fetch`; as rotas são chaves como "GET /v1/conta" (o caminho do contrato) e podem ser
 * trocadas no meio do teste. Como o proxy, só atende o que chega em `/api` e tira o prefixo.
 */
export function servidorFalso(pedidas: Record<string, Rota>) {
  // A maioria das contas não tem currículo e já resolveu o onboarding; quem testa isso troca a rota.
  const rotas: Record<string, Rota> = {
    'GET /v1/curriculo': responder(404, { detail: 'x' }),
    'GET /v1/perfil': responder(200, PERFIL_RESOLVIDO_NA_API),
    'GET /v1/dados-de-impacto': responder(200, IMPACTO_VAZIO_NA_API),
    'GET /v1/plano': responder(200, PLANO_VAZIO),
    ...pedidas,
  };
  const pedidos: { rota: string; corpo: unknown }[] = [];
  const corposLidos: string[] = [];
  vi.stubGlobal('fetch', async (caminho: string, opcoes: RequestInit = {}) => {
    if (!caminho.startsWith('/api/')) throw new Error(`Pedido fora de /api: ${caminho}`);
    const rota = `${opcoes.method ?? 'GET'} ${caminho.slice('/api'.length)}`;
    const { body } = opcoes;
    // O multipart é guardado como veio, para o teste olhar os campos.
    const corpo: unknown = body instanceof FormData ? body : body ? JSON.parse(String(body)) : undefined;
    pedidos.push({ rota, corpo });
    const responderRota = rotas[rota];
    if (!responderRota) throw new Error(`Rota não simulada: ${rota}`);
    // Como o fetch de verdade, desiste quando o sinal é abortado.
    const abortada = new Promise<never>((_, rejeitar) => {
      const desistir = () => rejeitar(new DOMException('Abortado', 'AbortError'));
      if (opcoes.signal?.aborted) desistir();
      opcoes.signal?.addEventListener('abort', desistir);
    });
    const falsa = await Promise.race([responderRota(), abortada]);
    if (falsa === 'sem-rede') throw new TypeError('Failed to fetch');
    const resposta = new Response(falsa.corpo === undefined ? null : JSON.stringify(falsa.corpo), { status: falsa.status });
    const lerJson = resposta.json.bind(resposta);
    resposta.json = () => {
      corposLidos.push(rota);
      return lerJson();
    };
    return resposta;
  });
  const quantos = (rota: string) => pedidos.filter((pedido) => pedido.rota === rota).length;
  return { rotas, pedidos, corposLidos, quantos };
}

/** Resposta que nunca chega: só o prazo do pedido a encerra. */
export const nuncaResponde: Rota = () => new Promise<RespostaFalsa>(() => {});
