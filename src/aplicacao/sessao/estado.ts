import type { Usuaria } from '../../dominio/usuaria';

/** Se a troca de conta foi percebida antes de enviar o nome, ou depois, quando ele pode ter sido gravado. */
export type ContaTrocadaComo = 'semGravar' | 'talvezGravado';

export type Estado =
  | { fase: 'carregando' }
  | { fase: 'falha'; erro: unknown }
  /**
   * `semConfirmacao`: o login não pôde ser conferido, então o cookie pode estar valendo.
   * `conferida`: ela pediu para verificar e não havia sessão.
   */
  | { fase: 'anonima'; motivo?: 'saiu' | 'expirou' | 'conferida'; semConfirmacao?: { erro: unknown } }
  /** `contaTrocada`: o cookie passou a ser de outra conta enquanto a tela estava aberta. */
  | { fase: 'logada'; usuaria: Usuaria; contaTrocada?: ContaTrocadaComo };


/** Não deu para saber se há sessão: ela continua na tela em que está, e o app não afirma nada. */
export const semConfirmar =
  (erro: unknown) =>
  (atual: Estado): Estado => {
    if (atual.fase === 'logada') return atual;
    const motivo = atual.fase === 'anonima' ? atual.motivo : undefined;
    // Objeto novo a cada falha, para o aviso receber o foco mesmo com o mesmo texto.
    return { fase: 'anonima', motivo, semConfirmacao: { erro } };
  };

/** A conferência respondeu que não há sessão: acaba a dúvida de antes. */
export const confirmarSemSessao = (atual: Estado): Estado =>
  atual.fase === 'anonima' && atual.semConfirmacao ? { fase: 'anonima', motivo: atual.motivo } : atual;
