import { ContaTrocada, ErroApi, SessaoNaoAberta } from '../erros';

/**
 * A resposta das rotas de conversas não diz de quem é: confere a conta depois de ler, e antes de dizer
 * que algo não existe (com o cookie de outra conta, a conversa "some").
 */
export async function naContaDaTela<T>(conferir: () => Promise<void>, ler: () => Promise<T>): Promise<T> {
  try {
    const resultado = await ler();
    await conferir();
    return resultado;
  } catch (erro) {
    if (erro instanceof ErroApi && erro.status === 404) await conferir();
    throw erro;
  }
}

/** A sessão desta tela acabou ou mudou: quem avisa é ela, e não há o que dizer na conversa. */
export function deOutraSessao(erro: unknown): boolean {
  if (erro instanceof ContaTrocada || erro instanceof SessaoNaoAberta) return true;
  if (erro instanceof ErroApi) return erro.status === 401;
  return erro instanceof DOMException && erro.name === 'AbortError';
}
