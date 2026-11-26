import { ErroApi } from '../../aplicacao/erros';
import type { components } from './tipos.gen';

type Esquemas = components['schemas'];

interface Opcoes {
  metodo?: 'POST';
  corpo?: unknown;
  signal?: AbortSignal;
}

async function lerJson<T>(resposta: Response): Promise<T> {
  try {
    return (await resposta.json()) as T;
  } catch {
    throw new ErroApi(resposta.status);
  }
}

async function erroDaResposta(resposta: Response): Promise<ErroApi> {
  // Um proxy no caminho pode responder sem JSON; o status basta.
  const corpo = (await resposta.json().catch(() => null)) as { codigo?: string; detail?: unknown } | null;
  const detalhes = Array.isArray(corpo?.detail) ? (corpo.detail as Esquemas['DetalheDeValidacao'][]) : [];
  const campos = detalhes.map((detalhe) => String(detalhe.loc[1]));
  return new ErroApi(resposta.status, corpo?.codigo, false, campos);
}

/** Mesmo endereço do app: o cookie de sessão vai sozinho, e o navegador manda o `Origin`. */
async function pedir(caminho: string, { metodo, corpo, signal }: Opcoes = {}): Promise<Response> {
  let resposta: Response;
  try {
    resposta = await fetch(caminho, {
      method: metodo,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      headers: corpo === undefined ? undefined : { 'Content-Type': 'application/json' },
      signal,
    });
  } catch (erro) {
    if (signal?.aborted) throw erro;
    throw new ErroApi(0, undefined, true);
  }
  if (!resposta.ok) throw await erroDaResposta(resposta);
  return resposta;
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
    conta: (signal?: AbortSignal) =>
      naSessao(async () => lerJson<Esquemas['ContaSaida']>(await pedir('/v1/conta', { signal }))),

    /** O corpo da resposta traz o token e não é lido: o navegador usa o cookie. */
    async entrar(corpo: Esquemas['PedidoLogin'], signal?: AbortSignal): Promise<void> {
      await pedir('/v1/auth/login', { metodo: 'POST', corpo, signal });
      epoca += 1;
    },

    async sair(signal?: AbortSignal): Promise<void> {
      await pedir('/v1/auth/sair', { metodo: 'POST', signal });
      epoca += 1;
    },

    async cadastrar(corpo: Esquemas['PedidoCadastro'], signal?: AbortSignal): Promise<void> {
      await pedir('/v1/auth/cadastro', { metodo: 'POST', corpo, signal });
    },

    consentimento: async (signal?: AbortSignal) =>
      lerJson<Esquemas['ConsentimentoSaida']>(await pedir('/v1/consentimento', { signal })),

    aoPerderSessao(ouvinte: () => void): () => void {
      aoPerder.add(ouvinte);
      return () => {
        aoPerder.delete(ouvinte);
      };
    },
  };
}
