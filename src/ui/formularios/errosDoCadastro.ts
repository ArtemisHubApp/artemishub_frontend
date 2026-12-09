import { ErroApi } from '../../aplicacao/erros';
import { NOME_MAXIMO, problemaNaSenha, problemaNoNome, SENHA_MAXIMA, SENHA_MINIMA } from '../../dominio/cadastro';

export type CampoDoCadastro = 'nome' | 'email' | 'senha';
/** Os campos que podem ser recusados: os de texto e a caixa do aceite. */
export type CampoRecusavel = CampoDoCadastro | 'aceito';
export type ErrosDoCadastro = Partial<Record<CampoRecusavel, string>>;

export const ROTULO_DO_NOME = 'Como você quer ser chamada?';
export const DICA_DO_NOME = 'Só o primeiro nome ou um apelido.';
export const DICA_DA_SENHA = `De ${SENHA_MINIMA} a ${SENHA_MAXIMA} caracteres.`;

export const ERRO_DO_ACEITE = 'Marque o aceite para criar sua conta.';

const NOME = {
  vazio: 'Diga como você quer ser chamada.',
  longo: `Use no máximo ${NOME_MAXIMO} caracteres: só o primeiro nome ou um apelido.`,
};
const NOME_RECUSADO = 'Não conseguimos usar esse nome. Use letras, números ou símbolos, sem caracteres invisíveis.';
const EMAIL_INVALIDO = 'Informe um e-mail válido.';
const SENHA_FORA_DO_TAMANHO = `A senha precisa ter de ${SENHA_MINIMA} a ${SENHA_MAXIMA} caracteres.`;

export function erroNoNome(nome: string): string | undefined {
  const problema = problemaNoNome(nome);
  return problema ? NOME[problema] : undefined;
}

/** O que dá para saber antes de enviar. */
export function conferirCadastro({ nome, email, senha }: Record<CampoDoCadastro, string>): ErrosDoCadastro {
  const erroDoNome = erroNoNome(nome);
  return {
    ...(erroDoNome && { nome: erroDoNome }),
    ...(!email.trim() && { email: 'Informe seu e-mail.' }),
    ...(problemaNaSenha(senha) && { senha: SENHA_FORA_DO_TAMANHO }),
  };
}

/** O que a API recusou, quando dá para apontar o campo. */
export function errosDaApi(erro: unknown): ErrosDoCadastro {
  if (!(erro instanceof ErroApi)) return {};
  if (erro.status === 409) return { email: 'Este e-mail já tem conta. Entre ou use outro.' };
  return {
    ...(erro.campos.includes('nome') && { nome: NOME_RECUSADO }),
    ...(erro.campos.includes('email') && { email: EMAIL_INVALIDO }),
    ...(erro.campos.includes('senha') && { senha: SENHA_FORA_DO_TAMANHO }),
  };
}
