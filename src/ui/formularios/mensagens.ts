import { ErroApi } from '../../aplicacao/erros';

const SEM_CONEXAO = 'Não foi possível falar com a Artemis. Confira sua conexão e tente de novo.';
const FORA_DO_AR = 'A Artemis está fora do ar no momento. Tente de novo em instantes.';
const ERRO_INESPERADO = 'Algo deu errado. Tente de novo em instantes.';

export const semResposta = (erro: unknown) => erro instanceof ErroApi && erro.rede;

/** Só culpa a conexão quando não houve resposta; 5xx inclui o proxy com a API fora. */
export function mensagemDeFalha(erro: unknown): string {
  if (semResposta(erro)) return SEM_CONEXAO;
  return erro instanceof ErroApi && erro.status >= 500 ? FORA_DO_AR : ERRO_INESPERADO;
}

export const ENVIO_EM_ANDAMENTO = 'Há um envio em andamento. Aguarde.';

/** Um erro só, sem dizer se foi o e-mail ou a senha. */
export function mensagemDoLogin(erro: unknown): string {
  const recusado = erro instanceof ErroApi && (erro.status === 401 || erro.status === 422);
  return recusado ? 'E-mail ou senha incorretos.' : mensagemDeFalha(erro);
}
