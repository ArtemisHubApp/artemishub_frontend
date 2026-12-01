import { ErroApi } from '../../aplicacao/erros';
import { mensagemDeFalha, semResposta } from '../formularios/mensagens';

export const LIMITES = 'PDF, JPEG ou PNG, até 10 MB. PDF com até 5 páginas.';
export const FINALIDADE =
  'Guardamos só o texto que você conferir; e-mail, telefone, CPF e CEP são retirados quando reconhecidos, e o ' +
  'arquivo é descartado na hora. ' +
  'O currículo vem ligado nas conversas novas, e o texto pode ir ao Google Gemini e ao Langfuse a cada ' +
  'pergunta, até você desligar na conversa ou apagar o currículo.';
export const LENDO = 'Lendo seu currículo. Pode levar até um minuto e meio.';
export const GUARDADO_NA_CONVERSA = 'Currículo guardado e ligado a esta conversa. O que você quer saber sobre ele?';
export const GUARDADO_NA_CONTA = 'Currículo guardado.';

export const RECUSAS = {
  grande: 'Arquivo grande demais. Escolha um de até 10 MB.',
  recusado: 'Não deu para ler esse arquivo. Envie um PDF, JPEG ou PNG legível; PDF com até 5 páginas.',
} as const;

const status = (erro: unknown) => (erro instanceof ErroApi ? erro.status : 0);

export const falhaAoLer = (erro: unknown) =>
  status(erro) === 503 ? 'O leitor de currículo está ocupado ou fora do ar.' : mensagemDeFalha(erro);

export function falhaAoGuardar(erro: unknown): string {
  if (status(erro) === 422) return 'O texto não foi aceito. Confira se ele não ficou vazio ou longo demais.';
  if (semResposta(erro)) return 'Não deu para confirmar se o currículo foi guardado. Tente guardar de novo.';
  return `Não deu para guardar o currículo. ${mensagemDeFalha(erro)}`;
}

/** O que impede de ligar o currículo já guardado, e se adianta tentar de novo. */
export function falhaAoLigar(erro: unknown): { mensagem: string; tentar: boolean } {
  if (status(erro) === 409) return { mensagem: 'O currículo não está mais guardado. Envie de novo.', tentar: false };
  if (status(erro) === 404) {
    return { mensagem: 'Seu currículo foi guardado, mas esta conversa não existe mais.', tentar: false };
  }
  return { mensagem: 'Seu currículo foi guardado, mas não deu para confirmar que ele ficou ligado a esta conversa.', tentar: true };
}
