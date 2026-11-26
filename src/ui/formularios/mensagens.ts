import { ErroApi } from '../../aplicacao/erros';

export const SEM_CONEXAO = 'Não foi possível falar com a Artemis. Confira sua conexão e tente de novo.';
const ERRO_INESPERADO = 'Algo deu errado. Tente de novo em instantes.';

export function mensagemDeFalha(erro: unknown): string {
  return erro instanceof ErroApi && erro.rede ? SEM_CONEXAO : ERRO_INESPERADO;
}
