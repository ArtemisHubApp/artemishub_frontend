import type { Usuaria } from '../../dominio/usuaria';

export type Estado =
  | { fase: 'carregando' }
  | { fase: 'falha'; erro: unknown }
  | { fase: 'anonima'; motivo?: 'saiu' | 'expirou' }
  /** `contaTrocada`: o cookie passou a ser de outra conta enquanto a tela estava aberta. */
  | { fase: 'logada'; usuaria: Usuaria; contaTrocada?: boolean };

