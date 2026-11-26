import type { Usuaria } from '../../dominio/usuaria';

export type Estado =
  | { fase: 'carregando' }
  | { fase: 'falha'; erro: unknown }
  | { fase: 'anonima'; motivo?: 'saiu' | 'expirou' }
  | { fase: 'logada'; usuaria: Usuaria };

