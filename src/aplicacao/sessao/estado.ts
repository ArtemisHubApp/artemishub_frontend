import type { Usuaria } from '../../dominio/usuaria';

/** Se a troca de conta foi percebida antes de enviar o nome, ou depois, quando ele pode ter sido gravado. */
export type ContaTrocadaComo = 'semGravar' | 'talvezGravado';

export type Estado =
  | { fase: 'carregando' }
  | { fase: 'falha'; erro: unknown }
  | { fase: 'anonima'; motivo?: 'saiu' | 'expirou' }
  /** `contaTrocada`: o cookie passou a ser de outra conta enquanto a tela estava aberta. */
  | { fase: 'logada'; usuaria: Usuaria; contaTrocada?: ContaTrocadaComo };

